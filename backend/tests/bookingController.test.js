import test from "node:test";
import assert from "node:assert/strict";
import Booking from "../models/Booking.js";
import Helper from "../models/Helper.js";
import { createBooking } from "../controllers/bookingController.js";

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    }
  };
}

// Return a future date in Toronto, including near month/year boundaries.
function futureCampusDate(daysAhead = 3) {
  const date = new Date(Date.now() + daysAhead * 86400000);

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

function bookingInput(overrides = {}) {
  return {
    meetingPlace: "B Block Entrance",
    date: futureCampusDate(),
    time: "14:30",
    description: "Exam in B101",
    ...overrides
  };
}

async function runBooking(input) {
  const res = mockResponse();
  await createBooking({ body: input }, res);
  return res;
}

function stubHelpers(helpers) {
  const originalFind = Helper.find;
  Helper.find = () => ({
    sort() {
      return this;
    },
    lean: async () => helpers
  });
  return () => {
    Helper.find = originalFind;
  };
}

function campusDateTime(minutesFromNow = 0) {
  const date = new Date(Date.now() + minutesFromNow * 60000);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Toronto",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(date);

  const value = (type) =>
    parts.find((part) => part.type === type)?.value;

  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${value("hour")}:${value("minute")}`
  };
}

test("Story 39 saves a valid future booking", async () => {
  const originalCreate = Booking.create;
  const originalExists = Booking.exists;
  const restoreHelpers = stubHelpers([
    { _id: "helper123", name: "Alex Helper" }
  ]);
  let savedData;

  try {
    Booking.exists = async () => null;
    Booking.create = async (data) => {
      savedData = data;
      return {
        toObject: () => ({ _id: "booking123", ...data })
      };
    };

    const res = await runBooking(bookingInput());

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(savedData.meetingPlace, "B Block Entrance");
    assert.equal(savedData.time, "14:30");
    assert.equal(savedData.description, "Exam in B101");
    assert.equal(savedData.helperId, "helper123");
    assert.equal(savedData.assignmentStatus, "Assigned");
    assert.deepEqual(res.body.booking.helper, { name: "Alex Helper" });
  } finally {
    Booking.create = originalCreate;
    Booking.exists = originalExists;
    restoreHelpers();
  }
});

test("Story 40 does not create an unassigned booking when no helper is free", async () => {
  const originalCreate = Booking.create;
  const originalExists = Booking.exists;
  const restoreHelpers = stubHelpers([
    { _id: "helper123", name: "Alex Helper" }
  ]);
  let createCalled = false;

  try {
    Booking.exists = async () => ({ _id: "existingBooking" });
    Booking.create = async () => {
      createCalled = true;
      return {};
    };

    const res = await runBooking(bookingInput());

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);
    assert.equal(
      res.body.message,
      "No helpers are available at the selected date and time. Please choose another time."
    );
    assert.equal(createCalled, false);
  } finally {
    Booking.create = originalCreate;
    Booking.exists = originalExists;
    restoreHelpers();
  }
});

test("Story 40 tries another helper after an assignment conflict", async () => {
  const originalCreate = Booking.create;
  const originalExists = Booking.exists;
  const restoreHelpers = stubHelpers([
    { _id: "helper123", name: "Alex Helper" },
    { _id: "helper456", name: "Sam Helper" }
  ]);
  let createCount = 0;
  let assignedHelperId;

  try {
    Booking.exists = async () => null;
    Booking.create = async (data) => {
      createCount += 1;
      if (createCount === 1) {
        const error = new Error("Duplicate assignment");
        error.code = 11000;
        throw error;
      }

      assignedHelperId = data.helperId;
      return {
        toObject: () => ({ _id: "booking123", ...data })
      };
    };

    const res = await runBooking(bookingInput());

    assert.equal(res.statusCode, 201);
    assert.equal(createCount, 2);
    assert.equal(assignedHelperId, "helper456");
    assert.deepEqual(res.body.booking.helper, { name: "Sam Helper" });
  } finally {
    Booking.create = originalCreate;
    Booking.exists = originalExists;
    restoreHelpers();
  }
});

test("Story 39 refuses a past date", async () => {
  const res = await runBooking(
    bookingInput({ date: "2020-01-01" })
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Choose a future date and time.");
});

test("Story 39 refuses an invalid calendar date", async () => {
  const res = await runBooking(
    bookingInput({ date: "2026-02-30" })
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Choose a valid date.");
});

test("Story 39 refuses an invalid time", async () => {
  const res = await runBooking(
    bookingInput({ time: "25:30" })
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Choose a valid time.");
});

test("Story 39 requires a meeting place", async () => {
  const res = await runBooking(
    bookingInput({ meetingPlace: "   " })
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Enter a meeting place.");
});

test("Story 39 handles database errors", async () => {
  const originalCreate = Booking.create;
  const originalExists = Booking.exists;
  const restoreHelpers = stubHelpers([
    { _id: "helper123", name: "Alex Helper" }
  ]);

  try {
    Booking.exists = async () => null;
    Booking.create = async () => {
      throw new Error("Database unavailable");
    };

    const res = await runBooking(bookingInput());

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
  } finally {
    Booking.create = originalCreate;
    Booking.exists = originalExists;
    restoreHelpers();
  }
});

test("Story 39 refuses a past date without saving", async () => {
  const originalCreate = Booking.create;
  let createCalled = false;

  try {
    Booking.create = async () => {
      createCalled = true;
      return {};
    };

    // A previous date is unambiguously in the past.
    const res = await runBooking(
      bookingInput({ date: "2020-01-01", time: "23:59" })
    );

    assert.equal(res.statusCode, 400);
    assert.equal(
      res.body.message,
      "Choose a future date and time."
    );
    assert.equal(createCalled, false);
  } finally {
    Booking.create = originalCreate;
  }
});

test("Story 39 refuses today's date with a past time", async () => {
  const past = campusDateTime(-60);

  const res = await runBooking(
    bookingInput({
      date: past.date,
      time: past.time
    })
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(
    res.body.message,
    "Choose a future date and time."
  );
});

test("Story 39 allows today's date with a future time", async () => {
  const originalCreate = Booking.create;
  const originalExists = Booking.exists;
  const restoreHelpers = stubHelpers([
    { _id: "helper123", name: "Alex Helper" }
  ]);

  try {
    Booking.exists = async () => null;
    Booking.create = async (data) => ({
      toObject: () => ({ _id: "booking123", ...data })
    });

    const future = campusDateTime(60);

    const res = await runBooking(
      bookingInput({
        date: future.date,
        time: future.time
      })
    );

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
  } finally {
    Booking.create = originalCreate;
    Booking.exists = originalExists;
    restoreHelpers();
  }
});
