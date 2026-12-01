import test from "node:test";
import assert from "node:assert/strict";
import Booking from "../models/Booking.js";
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
  let savedData;

  try {
    Booking.create = async (data) => {
      savedData = data;
      return { _id: "booking123", ...data };
    };

    const res = await runBooking(bookingInput());

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(savedData.meetingPlace, "B Block Entrance");
    assert.equal(savedData.time, "14:30");
    assert.equal(savedData.description, "Exam in B101");
  } finally {
    Booking.create = originalCreate;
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

  try {
    Booking.create = async () => {
      throw new Error("Database unavailable");
    };

    const res = await runBooking(bookingInput());

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
  } finally {
    Booking.create = originalCreate;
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

  try {
    Booking.create = async (data) => ({
      _id: "booking123",
      ...data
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
  }
});
