import test from "node:test";
import assert from "node:assert/strict";
import Event from "../models/Event.js";

test("Story 32 saves a valid event name and room", () => {
  const event = new Event({ name: "  New Student Orientation  ", room: "  A3-74 " });
  assert.equal(event.validateSync(), undefined);
  assert.equal(event.name, "New Student Orientation");
  assert.equal(event.room, "A3-74");
});

test("Story 32 requires an event name and room", () => {
  const error = new Event({}).validateSync();
  assert.ok(error.errors.name);
  assert.ok(error.errors.room);
});
