import test from "node:test";
import assert from "node:assert/strict";
import Booking from "../models/Booking.js";

test("Story 39: saves a booking with its meeting place, date, and time", () => {
  const booking = new Booking({
    meetingPlace: "  B Block entrance  ",
    date: "2027-01-15",
    time: "09:30",
    description: "  First class  "
  });

  assert.equal(booking.validateSync(), undefined);
  assert.equal(booking.meetingPlace, "B Block entrance");
  assert.equal(booking.date, "2027-01-15");
  assert.equal(booking.time, "09:30");
  assert.equal(booking.description, "First class");
});

test("Story 39: a booking can omit the optional details", () => {
  const booking = new Booking({
    meetingPlace: "B Block entrance",
    date: "2027-01-15",
    time: "09:30"
  });

  assert.equal(booking.validateSync(), undefined);
  assert.equal(booking.description, "");
});

test("Story 39: requires a meeting place, date, and time", () => {
  const booking = new Booking({
    meetingPlace: "   ",
    date: "",
    time: "   "
  });

  const error = booking.validateSync();

  assert.equal(error.errors.meetingPlace.message, "Enter a meeting place.");
  assert.equal(error.errors.date.message, "Choose a date.");
  assert.equal(error.errors.time.message, "Choose a time.");
});

test("Story 39: keeps only a real calendar date and a real time", () => {
  const booking = new Booking({
    meetingPlace: "B Block entrance",
    date: "2027-02-31",
    time: "25:99"
  });

  const error = booking.validateSync();

  assert.equal(error.errors.date.message, "Choose a date.");
  assert.equal(error.errors.time.message, "Choose a time.");
});
