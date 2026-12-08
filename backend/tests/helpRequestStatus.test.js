
import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import HelpRequest from "../models/HelpRequest.js";
import Helper from "../models/Helper.js";
import {
  updateHelpRequestStatus
} from "../controllers/helpRequestStatusController.js";

const requestId = new mongoose.Types.ObjectId().toString();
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

// Test 1: Accepted -> On the Way
test("Story 10 changes Accepted to On the Way", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFindHelper = Helper.findById;

  try {
    Helper.findById = async () => ({ _id: helperId, isActive: true });
    HelpRequest.findOneAndUpdate = async (filter, update, options) => {
      assert.equal(filter._id, requestId);
      assert.equal(filter.status, "Accepted");
      assert.equal(filter.helperId, helperId);
      assert.equal(update.$set.status, "On the Way");
      assert.equal(options.runValidators, true);

      return {
        _id: requestId,
        status: "On the Way"
      };
    };

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "On the Way", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.request.status, "On the Way");

  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    Helper.findById = originalFindHelper;
  }
});

// Test 2: On the Way -> Arrived
test("Story 20 changes On the Way to Arrived", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFindHelper = Helper.findById;

  try {
    Helper.findById = async () => ({ _id: helperId, isActive: true });
    HelpRequest.findOneAndUpdate = async (filter, update) => {
      assert.equal(filter.status, "On the Way");
      assert.equal(filter.helperId, helperId);
      assert.equal(update.$set.status, "Arrived");

      return {
        _id: requestId,
        status: "Arrived"
      };
    };

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "Arrived", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.request.status, "Arrived");

  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    Helper.findById = originalFindHelper;
  }
});

// Test 3: Arrived -> Completed
test("Story 22 changes Arrived to Completed", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFindHelper = Helper.findById;

  try {
    Helper.findById = async () => ({ _id: helperId, isActive: true });
    HelpRequest.findOneAndUpdate = async (filter, update) => {
      assert.equal(filter.status, "Arrived");
      assert.equal(filter.helperId, helperId);
      assert.equal(update.$set.status, "Completed");

      return {
        _id: requestId,
        status: "Completed"
      };
    };

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "Completed", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.request.status, "Completed");

  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    Helper.findById = originalFindHelper;
  }
});

// Test 4: Reject invalid status
test("Story 10 rejects invalid status transitions", async () => {
  const originalFindHelper = Helper.findById;

  try {
    Helper.findById = async () => ({ _id: helperId, isActive: true });

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "Pending", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
  } finally {
    Helper.findById = originalFindHelper;
  }
});

// Test 5: Reject invalid request ID
test("Story 10 rejects invalid request IDs", async () => {
  const res = mockResponse();

  await updateHelpRequestStatus(
    {
      params: { id: "invalid-id" },
      body: { status: "Completed", helperId }
    },
    res
  );

  assert.equal(res.statusCode, 400);
});

// Test 6: Reject unavailable transitions
test("Story 10 rejects unavailable transitions", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFindHelper = Helper.findById;

  try {
    Helper.findById = async () => ({ _id: helperId, isActive: true });
    HelpRequest.findOneAndUpdate = async () => null;

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "Completed", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);

  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    Helper.findById = originalFindHelper;
  }
});

// Test 7: Handle database errors
test("Story 10 handles database errors", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFindHelper = Helper.findById;
  const originalConsoleError = console.error;

  try {
    Helper.findById = async () => ({ _id: helperId, isActive: true });
    HelpRequest.findOneAndUpdate = async () => {
      throw new Error("Database unavailable");
    };

    console.error = () => {};

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "On the Way", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);

  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    Helper.findById = originalFindHelper;
    console.error = originalConsoleError;
  }
});

test("Story 20 requires a valid helper ID", async () => {
  const res = mockResponse();

  await updateHelpRequestStatus(
    {
      params: { id: requestId },
      body: { status: "On the Way" }
    },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Valid helper ID is required");
});

test("Story 20 refuses inactive helpers", async () => {
  const originalFindHelper = Helper.findById;
  const originalUpdate = HelpRequest.findOneAndUpdate;

  try {
    Helper.findById = async () => ({
      _id: helperId,
      isActive: false
    });

    HelpRequest.findOneAndUpdate = async () => {
      assert.fail("Should not update a request for an inactive helper");
    };

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "On the Way", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 403);
    assert.equal(
      res.body.message,
      "This helper account is inactive or unavailable."
    );
  } finally {
    Helper.findById = originalFindHelper;
    HelpRequest.findOneAndUpdate = originalUpdate;
  }
});

// Story 20 (#309): Verify the arrival update query and options.
test("Story 20 arrival update uses the assigned helper and validators", async () => {
  const originalUpdate = HelpRequest.findOneAndUpdate;
  const originalFindHelper = Helper.findById;
  let captured;

  try {
    Helper.findById = async () => ({
      _id: helperId,
      isActive: true
    });

    HelpRequest.findOneAndUpdate = async (filter, update, options) => {
      captured = { filter, update, options };

      return {
        _id: requestId,
        helperId,
        status: "Arrived"
      };
    };

    const res = mockResponse();

    await updateHelpRequestStatus(
      {
        params: { id: requestId },
        body: { status: "Arrived", helperId }
      },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.request.status, "Arrived");
    assert.equal(captured.filter._id, requestId);
    assert.equal(captured.filter.status, "On the Way");
    assert.equal(captured.filter.helperId, helperId);
    assert.equal(captured.update.$set.status, "Arrived");
    assert.equal(captured.options.runValidators, true);
    assert.equal(captured.options.returnDocument, "after");
  } finally {
    HelpRequest.findOneAndUpdate = originalUpdate;
    Helper.findById = originalFindHelper;
  }
});