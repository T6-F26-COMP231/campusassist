import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import {
  LOAD_BOOKINGS_FAILED_MESSAGE,
  NO_HELPER_SELECTED_MESSAGE,
  listHelperBookings
} from "../controllers/bookingController.js";

const helperId = new mongoose.Types.ObjectId().toString();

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

test("Story 41 returns the bookings assigned to the helper", async () => {
  const originalFind = Booking.find;
  const saved = {
    _id: new mongoose.Types.ObjectId(),
    date: "2027-01-15",
    time: "09:30",
    meetingPlace: "B Block entrance",
    description: "First class",
    assignmentStatus: "Assigned"
  };

  try {
    Booking.find = (filter) => {
      assert.equal(String(filter.helperId), helperId);
      return {
        sort() {
          return this;
        },
        lean: async () => [saved]
      };
    };

    const res = mockResponse();
    await listHelperBookings({ query: { helperId } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.deepEqual(res.body.bookings, [{
      id: String(saved._id),
      date: "2027-01-15",
      time: "09:30",
      meetingPlace: "B Block entrance",
      description: "First class",
      status: "Assigned"
    }]);
  } finally {
    Booking.find = originalFind;
  }
});

test("Story 41 does not list bookings when no helper is selected", async () => {
  const originalFind = Booking.find;
  let called = false;

  try {
    Booking.find = () => {
      called = true;
      throw new Error("must not query");
    };

    const res = mockResponse();
    await listHelperBookings({ query: {} }, res);

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.message, NO_HELPER_SELECTED_MESSAGE);
    assert.equal(called, false);
  } finally {
    Booking.find = originalFind;
  }
});

test("Story 41 reports a database failure", async () => {
  const originalFind = Booking.find;
  const originalConsoleError = console.error;

  try {
    console.error = () => {};
    Booking.find = () => ({
      sort() {
        return this;
      },
      lean: async () => {
        throw new Error("Database unavailable");
      }
    });

    const res = mockResponse();
    await listHelperBookings({ query: { helperId } }, res);

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.message, LOAD_BOOKINGS_FAILED_MESSAGE);
  } finally {
    Booking.find = originalFind;
    console.error = originalConsoleError;
  }
});
