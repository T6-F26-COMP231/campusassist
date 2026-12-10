import test from "node:test";
import assert from "node:assert/strict";
import Booking from "../models/Booking.js";
import { cancelBooking } from "../controllers/bookingController.js";

const BOOKING_ID = "64b7f0c2a1b2c3d4e5f60718";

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

async function runCancel(id) {
  const res = mockResponse();
  await cancelBooking({ params: { id } }, res);
  return res;
}

// Replace Booking.findOneAndUpdate and Booking.findById, then restore them.
function stubBooking({ updated = null, existing = null } = {}) {
  const original = {
    findOneAndUpdate: Booking.findOneAndUpdate,
    findById: Booking.findById
  };
  const calls = { update: [], findById: [] };

  Booking.findOneAndUpdate = async (...args) => {
    calls.update.push(args);
    return updated;
  };

  Booking.findById = (id) => {
    calls.findById.push(id);
    return {
      select() {
        return this;
      },
      lean: async () => existing
    };
  };

  return {
    calls,
    restore() {
      Booking.findOneAndUpdate = original.findOneAndUpdate;
      Booking.findById = original.findById;
    }
  };
}

test("Story 43 cancels a booking and frees its helper", async () => {
  const stub = stubBooking({
    updated: { _id: BOOKING_ID, status: "Cancelled", helperId: null }
  });

  try {
    const res = await runCancel(BOOKING_ID);
    const [filter, update, options] = stub.calls.update[0];

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.message, "Booking cancelled successfully.");
    assert.equal(res.body.booking.status, "Cancelled");

    // Only a booking that is not cancelled and has not started can change.
    assert.equal(filter._id, BOOKING_ID);
    assert.deepEqual(filter.status, { $ne: "Cancelled" });
    assert.equal(filter.$or.length, 2);

    // The helper is released and the cancellation is recorded.
    assert.equal(update.$set.status, "Cancelled");
    assert.equal(update.$set.helperId, null);
    assert.ok(update.$set.cancelledAt instanceof Date);
    assert.equal(options.new, true);
  } finally {
    stub.restore();
  }
});

test("Story 43 refuses a malformed booking ID without touching the database", async () => {
  const stub = stubBooking();

  try {
    const res = await runCancel("not-an-id");

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Invalid booking ID.");
    assert.equal(stub.calls.update.length, 0);
    assert.equal(stub.calls.findById.length, 0);
  } finally {
    stub.restore();
  }
});

test("Story 43 returns 404 when the booking does not exist", async () => {
  const stub = stubBooking({ updated: null, existing: null });

  try {
    const res = await runCancel(BOOKING_ID);

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Booking not found.");
  } finally {
    stub.restore();
  }
});

test("Story 43 returns 409 when the booking is already cancelled", async () => {
  const stub = stubBooking({
    updated: null,
    existing: { _id: BOOKING_ID, status: "Cancelled" }
  });

  try {
    const res = await runCancel(BOOKING_ID);

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "This booking is already cancelled.");
  } finally {
    stub.restore();
  }
});

test("Story 43 returns 409 when the booking has already started", async () => {
  const stub = stubBooking({
    updated: null,
    existing: { _id: BOOKING_ID, status: "Booked" }
  });

  try {
    const res = await runCancel(BOOKING_ID);

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);
    assert.equal(
      res.body.message,
      "This booking has already started and cannot be cancelled."
    );
  } finally {
    stub.restore();
  }
});

test("Story 43 handles database errors", async () => {
  const original = Booking.findOneAndUpdate;
  const originalConsoleError = console.error;

  try {
    console.error = () => {};
    Booking.findOneAndUpdate = async () => {
      throw new Error("Database unavailable");
    };

    const res = await runCancel(BOOKING_ID);

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Unable to cancel booking.");
  } finally {
    Booking.findOneAndUpdate = original;
    console.error = originalConsoleError;
  }
});

test("Story 43: a new booking starts as Booked and is not cancelled", () => {
  const booking = new Booking({
    meetingPlace: "B Block entrance",
    date: "2027-01-15",
    time: "09:30"
  });

  assert.equal(booking.validateSync(), undefined);
  assert.equal(booking.status, "Booked");
  assert.equal(booking.cancelledAt, null);
});

test("Story 43: a booking only accepts the Booked and Cancelled statuses", () => {
  const booking = new Booking({
    meetingPlace: "B Block entrance",
    date: "2027-01-15",
    time: "09:30",
    status: "Finished"
  });

  assert.ok(booking.validateSync().errors.status);
});

test("Story 43: a cancelled booking without a helper is valid", () => {
  const booking = new Booking({
    meetingPlace: "B Block entrance",
    date: "2027-01-15",
    time: "09:30",
    helperId: null,
    status: "Cancelled",
    cancelledAt: new Date()
  });

  assert.equal(booking.validateSync(), undefined);
});

test("Story 43: the helper slot index only covers bookings that have a helper", () => {
  const [fields, options] = Booking.schema
    .indexes()
    .find(([keys]) => keys.helperId === 1 && keys.date === 1 && keys.time === 1);

  assert.deepEqual(fields, { helperId: 1, date: 1, time: 1 });
  assert.equal(options.unique, true);
  assert.deepEqual(options.partialFilterExpression, {
    helperId: { $type: "objectId" }
  });
});