import test from "node:test";
import assert from "node:assert/strict";
import { getEvents } from "../controllers/eventController.js";
import Event from "../models/Event.js";

function mockResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; }
  };
}

test("Story 32 returns events and rooms in the frontend format", async () => {
  const originalFind = Event.find;
  try {
    let filter;
    Event.find = (input) => {
      filter = input;
      return {
        select(fields) { assert.equal(fields, "name room"); return this; },
        sort(order) { assert.deepEqual(order, { name: 1 }); return this; },
        lean: async () => [
          { _id: "e1", name: "Campus Open House", room: "B2-02" },
          { _id: "e2", name: "New Student Orientation", room: "A3-74" }
        ]
      };
    };
    const res = mockResponse();
    await getEvents({}, res);
    assert.deepEqual(filter, {});
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      success: true,
      events: [
        { id: "e1", name: "Campus Open House", room: "B2-02" },
        { id: "e2", name: "New Student Orientation", room: "A3-74" }
      ]
    });
  } finally { Event.find = originalFind; }
});

test("Story 32 returns an empty list when there are no events", async () => {
  const originalFind = Event.find;
  try {
    Event.find = () => ({ select() { return this; }, sort() { return this; }, lean: async () => [] });
    const res = mockResponse();
    await getEvents({}, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, { success: true, events: [] });
  } finally { Event.find = originalFind; }
});

test("Story 32 skips records missing an event name or room", async () => {
  const originalFind = Event.find;
  try {
    Event.find = () => ({ select() { return this; }, sort() { return this; }, lean: async () => [
      { _id: "a", name: "Talk", room: "A1-01" },
      { _id: "b", name: "No Room" },
      { _id: "c", room: "C2-10" }
    ] });
    const res = mockResponse();
    await getEvents({}, res);
    assert.deepEqual(res.body.events, [{ id: "a", name: "Talk", room: "A1-01" }]);
  } finally { Event.find = originalFind; }
});

test("Story 32 returns a server error when the database cannot be read", async () => {
  const originalFind = Event.find;
  const originalError = console.error;
  try {
    Event.find = () => { throw new Error("Database unavailable"); };
    console.error = () => {};
    const res = mockResponse();
    await getEvents({}, res);
    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { success: false, message: "Unable to load events" });
  } finally {
    Event.find = originalFind;
    console.error = originalError;
  }
});
