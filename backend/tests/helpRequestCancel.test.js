import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import HelpRequest from "../models/HelpRequest.js";
import { cancelHelpRequest } from "../controllers/helpRequestCancelController.js";

const REQUEST_ID = new mongoose.Types.ObjectId().toString();
const HELPER_ID = new mongoose.Types.ObjectId().toString();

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

test("Story 9 cancels a pending help request", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;

  try {
    HelpRequest.findOneAndUpdate = async (filter, update, options) => {
      assert.equal(filter._id, REQUEST_ID);
      assert.deepEqual(filter.status.$in, [
        "Pending", "Accepted", "On the Way", "Arrived"
      ]);
      assert.equal(update.$set.status, "Cancelled");
      assert.equal(options.runValidators, true);

      return {
        _id: REQUEST_ID,
        status: "Cancelled",
        helperId: null
      };
    };

    const res = mockResponse();

    await cancelHelpRequest(
      { params: { id: REQUEST_ID } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.request.status, "Cancelled");
  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
  }
});

test("Story 9 cancels an accepted request and preserves its helper ID", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;

  try {
    HelpRequest.findOneAndUpdate = async (filter, update) => {
      assert.equal(filter._id, REQUEST_ID);
      assert.equal(update.$set.status, "Cancelled");
      assert.equal(Object.hasOwn(update.$set, "helperId"), false);

      return {
        _id: REQUEST_ID,
        status: "Cancelled",
        helperId: HELPER_ID
      };
    };

    const res = mockResponse();

    await cancelHelpRequest({ params: { id: REQUEST_ID } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.request.helperId, HELPER_ID);
  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
  }
});

test("Story 9 refuses cancellation of a completed request", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFind = HelpRequest.findById;

  try {
    HelpRequest.findOneAndUpdate = async () => null;
    HelpRequest.findById = async () => ({ status: "Completed" });

    const res = mockResponse();

    await cancelHelpRequest({ params: { id: REQUEST_ID } }, res);

    assert.equal(res.statusCode, 409);
    assert.equal(
      res.body.message,
      "A completed request cannot be cancelled."
    );
  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    HelpRequest.findById = originalFind;
  }
});

test("Story 9 refuses cancellation of an already cancelled request", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFind = HelpRequest.findById;

  try {
    HelpRequest.findOneAndUpdate = async () => null;
    HelpRequest.findById = async () => ({ status: "Cancelled" });

    const res = mockResponse();

    await cancelHelpRequest({ params: { id: REQUEST_ID } }, res);

    assert.equal(res.statusCode, 409);
    assert.equal(
      res.body.message,
      "This request is already cancelled."
    );
  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    HelpRequest.findById = originalFind;
  }
});

test("Story 9 rejects an invalid request ID", async () => {
  const res = mockResponse();

  await cancelHelpRequest({ params: { id: "invalid-id" } }, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("Story 9 reports a missing request", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFind = HelpRequest.findById;

  try {
    HelpRequest.findOneAndUpdate = async () => null;
    HelpRequest.findById = async () => null;

    const res = mockResponse();

    await cancelHelpRequest({ params: { id: REQUEST_ID } }, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    HelpRequest.findById = originalFind;
  }
});

test("Story 9 handles database errors", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalConsoleError = console.error;

  try {
    HelpRequest.findOneAndUpdate = async () => {
      throw new Error("Database unavailable");
    };
    console.error = () => {};

    const res = mockResponse();

    await cancelHelpRequest({ params: { id: REQUEST_ID } }, res);

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    console.error = originalConsoleError;
  }
});
