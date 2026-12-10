import test from "node:test";
import assert from "node:assert/strict";
import Booking from "../models/Booking.js";
import Helper from "../models/Helper.js";
import { getHelperBookings } from "../controllers/helperBookingController.js";

const HELPER_ID = "507f1f77bcf86cd799439011";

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

test("Story 41 lists bookings assigned to the selected helper", async () => {
  const originalHelperFind = Helper.findById;
  const originalBookingFind = Booking.find;

  try {
    Helper.findById = async () => ({
      _id: HELPER_ID,
      name: "Test Helper"
    });

    Booking.find = (filter) => {
      assert.equal(filter.helperId, HELPER_ID);
      assert.deepEqual(filter.status, { $ne: "Cancelled" });

      return {
        sort(order) {
          assert.deepEqual(order, { date: 1, time: 1 });
          return this;
        },
        async lean() {
          return [
            {
              _id: "booking1",
              date: "2026-12-15",
              time: "09:30",
              meetingPlace: "A Block Entrance",
              description: "Exam assistance",
              assignmentStatus: "Assigned"
            }
          ];
        }
      };
    };

    const res = mockResponse();

    await getHelperBookings(
      { params: { helperId: HELPER_ID } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.count, 1);

    assert.deepEqual(res.body.bookings[0], {
      id: "booking1",
      date: "2026-12-15",
      time: "09:30",
      meetingPlace: "A Block Entrance",
      description: "Exam assistance",
      status: "Assigned"
    });
  } finally {
    Helper.findById = originalHelperFind;
    Booking.find = originalBookingFind;
  }
});

test("Story 41 refuses an invalid helper ID", async () => {
  const res = mockResponse();

  await getHelperBookings(
    { params: { helperId: "invalid" } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("Story 41 reports a helper account that does not exist", async () => {
  const originalHelperFind = Helper.findById;

  try {
    Helper.findById = async () => null;

    const res = mockResponse();

    await getHelperBookings(
      { params: { helperId: HELPER_ID } },
      res
    );

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
  } finally {
    Helper.findById = originalHelperFind;
  }
});

test("Story 41 handles database errors", async () => {
  const originalHelperFind = Helper.findById;
  const originalBookingFind = Booking.find;
  const originalConsoleError = console.error;

  try {
    Helper.findById = async () => ({ _id: HELPER_ID });

    Booking.find = () => {
      throw new Error("Database unavailable");
    };

    console.error = () => {};

    const res = mockResponse();

    await getHelperBookings(
      { params: { helperId: HELPER_ID } },
      res
    );

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
  } finally {
    Helper.findById = originalHelperFind;
    Booking.find = originalBookingFind;
    console.error = originalConsoleError;
  }
});

test("Story 41 excludes cancelled bookings from the helper's list", async () => {
  const originalHelperFind = Helper.findById;
  const originalBookingFind = Booking.find;

  const sampleBookings = [
    {
      _id: "booking1",
      helperId: HELPER_ID,
      date: "2026-12-15",
      time: "09:30",
      meetingPlace: "A Block Entrance",
      status: "Active"
    },
    {
      _id: "booking2",
      helperId: HELPER_ID,
      date: "2026-12-16",
      time: "10:00",
      meetingPlace: "B Block Entrance",
      status: "Cancelled"
    }
  ];

  try {
    Helper.findById = async () => ({
      _id: HELPER_ID,
      name: "Test Helper"
    });

    Booking.find = (filter) => {
      assert.equal(filter.helperId, HELPER_ID);
      assert.deepEqual(filter.status, { $ne: "Cancelled" });

      const matching = sampleBookings.filter(
        (booking) =>
          booking.helperId === filter.helperId &&
          booking.status !== filter.status.$ne
      );

      return {
        sort(order) {
          assert.deepEqual(order, { date: 1, time: 1 });
          return this;
        },
        async lean() {
          return matching;
        }
      };
    };

    const res = mockResponse();

    await getHelperBookings(
      { params: { helperId: HELPER_ID } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.count, 1);

    assert.equal(res.body.bookings[0].id, "booking1");
    assert.equal(res.body.bookings[0].status, "Active");

    assert.equal(
      res.body.bookings.some((booking) => booking.id === "booking2"),
      false
    );

  } finally {
    Helper.findById = originalHelperFind;
    Booking.find = originalBookingFind;
  }
});
