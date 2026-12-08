import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";

import HelpRequest from "../models/HelpRequest.js";
import { completeHelpRequest } from "../controllers/helpRequestCompleteController.js";

const REQUEST_ID = new mongoose.Types.ObjectId().toString();
const HELPER_ID = new mongoose.Types.ObjectId().toString();
const OTHER_HELPER_ID = new mongoose.Types.ObjectId().toString();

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

function mockRequest(
  requestId = REQUEST_ID,
  helperId = HELPER_ID
) {
  return {
    params: { id: requestId },
    body: { helperId }
  };
}

function savedRequest(status = "Completed") {
  return {
    _id: REQUEST_ID,
    helperId: HELPER_ID,
    status
  };
}

// Test 1: Complete an Accepted request.
test("Story 22 completes an Accepted request", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async (filter, update, options) => {
      assert.equal(filter._id, REQUEST_ID);
      assert.equal(filter.helperId, HELPER_ID);
      assert.deepEqual(filter.status.$in, [
        "Accepted",
        "On the Way",
        "Arrived"
      ]);

      assert.equal(update.$set.status, "Completed");
      assert.equal(options.returnDocument, "after");
      assert.equal(options.runValidators, true);

      return savedRequest();
    }
  );

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.request.status, "Completed");
});

// Test 2: Complete a request from On the Way.
test("Story 22 completes an On the Way request", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async (filter, update) => {
      assert.ok(filter.status.$in.includes("On the Way"));
      assert.equal(update.$set.status, "Completed");

      return savedRequest();
    }
  );

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.request.status, "Completed");
});

// Test 3: Complete an Arrived request.
test("Story 22 completes an Arrived request", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async (filter, update) => {
      assert.ok(filter.status.$in.includes("Arrived"));
      assert.equal(update.$set.status, "Completed");

      return savedRequest();
    }
  );

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.request.status, "Completed");
});

// Test 4: Reject an invalid request ID.
test("Story 22 rejects an invalid request ID", async () => {
  const res = mockResponse();

  await completeHelpRequest(
    mockRequest("invalid-id"),
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, "Invalid help request ID.");
});

// Test 5: Reject a missing helper ID.
test("Story 22 requires a helper ID", async () => {
  const res = mockResponse();

  await completeHelpRequest(
    {
      params: { id: REQUEST_ID },
      body: {}
    },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(
    res.body.message,
    "A valid helper ID is required."
  );
});

// Test 6: Reject an invalid helper ID.
test("Story 22 rejects an invalid helper ID", async () => {
  const res = mockResponse();

  await completeHelpRequest(
    mockRequest(REQUEST_ID, "invalid-helper"),
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

// Test 7: Reject a request that does not exist.
test("Story 22 rejects a missing request", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async () => null
  );

  t.mock.method(
    HelpRequest,
    "findById",
    async () => null
  );

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, "Help request not found.");
});

// Test 8: Prevent completing an already completed request.
test("Story 22 rejects an already completed request", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async () => null
  );

  t.mock.method(
    HelpRequest,
    "findById",
    async () => savedRequest("Completed")
  );

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
  assert.equal(
    res.body.message,
    "This request is already completed."
  );
});

// Test 9: Prevent completing a cancelled request.
test("Story 22 rejects a cancelled request", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async () => null
  );

  t.mock.method(
    HelpRequest,
    "findById",
    async () => savedRequest("Cancelled")
  );

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
  assert.equal(
    res.body.message,
    "A cancelled request cannot be completed."
  );
});

// Test 10: Prevent another helper from completing the request.
test("Story 22 rejects a different helper", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async () => null
  );

  t.mock.method(
    HelpRequest,
    "findById",
    async () => savedRequest("Accepted")
  );

  const res = mockResponse();

  await completeHelpRequest(
    mockRequest(REQUEST_ID, OTHER_HELPER_ID),
    res
  );

  assert.equal(res.statusCode, 403);
  assert.equal(res.body.success, false);
  assert.equal(
    res.body.message,
    "Only the assigned helper can complete this request."
  );
});

// Test 11: Reject a request that is still Pending.
test("Story 22 rejects a Pending request", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async () => null
  );

  t.mock.method(
    HelpRequest,
    "findById",
    async () => savedRequest("Pending")
  );

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 409);
  assert.equal(res.body.success, false);
  assert.equal(
    res.body.message,
    "This request cannot be completed in its current status."
  );
});

// Test 12: Handle a database failure.
test("Story 22 handles database errors", async (t) => {
  t.mock.method(
    HelpRequest,
    "findOneAndUpdate",
    async () => {
      throw new Error("Test database failure");
    }
  );

  t.mock.method(console, "error", () => {});

  const res = mockResponse();

  await completeHelpRequest(mockRequest(), res);

  assert.equal(res.statusCode, 500);
  assert.equal(res.body.success, false);
  assert.equal(
    res.body.message,
    "Unable to complete help request."
  );
});
