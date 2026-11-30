
import test from "node:test";
import assert from "node:assert/strict";
import {
  createHelpRequest,
  getPendingRequests
} from "../controllers/helpRequestController.js";
import HelpRequest from "../models/HelpRequest.js";
import Helper from "../models/Helper.js";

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

test("Story 8 creates a pending help request", async () => {
  const originalCreate = HelpRequest.create;

  try {
    HelpRequest.create = async (input) => ({
      _id: "request-id",
      ...input,
      status: "Pending"
    });

    const res = mockResponse();
    await createHelpRequest(
      {
        body: {
          currentLocation: "  B Block, Floor 1  ",
          description: "  Need help reaching B101  ",
          assistanceType: "Standard Guiding"
        }
      },
      res
    );

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.request.status, "Pending");
  } finally {
    HelpRequest.create = originalCreate;
  }
});

test("Story 8 rejects a missing location", async () => {
  const res = mockResponse();

  await createHelpRequest(
    { body: { currentLocation: "   " } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("Story 17 retrieves pending requests in B Block", async () => {
  const originalFind = HelpRequest.find;
  const originalFindHelper = Helper.findById;
  const helperId = "507f1f77bcf86cd799439011";

  const sampleRequests = [
    {
      currentLocation: "B Block, Floor 1",
      description: "Needs help with classroom door",
      status: "Pending"
    }
  ];

  try {
    Helper.findById = async () => ({
      _id: helperId,
      isActive: true
    });

    HelpRequest.find = (filter) => {
      assert.equal(filter.status, "Pending");
      assert.equal(filter.helperId, null);
      assert.ok(filter.currentLocation instanceof RegExp);

      assert.equal(
        filter.currentLocation.test("B Block, Floor 1"),
        true
      );

      assert.equal(
        filter.currentLocation.test("A Block, Floor 2"),
        false
      );

      return {
        select() { return this; },
        sort() { return this; },
        async lean() { return sampleRequests; }
      };
    };

    const res = mockResponse();

    await getPendingRequests(
      { query: { block: "B", helperId } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.block, "B");
    assert.equal(res.body.count, 1);
    assert.deepEqual(res.body.requests, sampleRequests);
  } finally {
    HelpRequest.find = originalFind;
    Helper.findById = originalFindHelper;
  }
});

test("Story 17 rejects an invalid block", async () => {
  const originalFindHelper = Helper.findById;
  const helperId = "507f1f77bcf86cd799439011";

  try {
    // Simulate an active helper.
    Helper.findById = async () => ({
      _id: helperId,
      isActive: true
    });

    const res = mockResponse();

    await getPendingRequests(
      { query: { block: "D", helperId } },
      res
    );

    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(
      res.body.message,
      "Please provide a valid campus block: A, B or C"
    );
  } finally {
    Helper.findById = originalFindHelper;
  }
});

test("Story 17 handles database errors", async () => {
  const originalFind = HelpRequest.find;
  const originalFindHelper = Helper.findById;
  const helperId = "507f1f77bcf86cd799439011";
  const originalConsoleError = console.error;

  try {
    Helper.findById = async () => ({
      _id: helperId,
      isActive: true
    });

    HelpRequest.find = () => {
      throw new Error("Database unavailable");
    };

    console.error = () => {};

    const res = mockResponse();

    await getPendingRequests(
      { query: { block: "B", helperId } },
      res
    );

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
  } finally {
    HelpRequest.find = originalFind;
    Helper.findById = originalFindHelper;
    console.error = originalConsoleError;
  }
});

test("Story 29 blocks inactive helpers from viewing open requests", async () => {
  const originalFindHelper = Helper.findById;
  const originalFindRequests = HelpRequest.find;
  const helperId = "507f1f77bcf86cd799439011";
  let requestsQueried = false;

  try {
    Helper.findById = async () => ({
      _id: helperId,
      isActive: false
    });

    HelpRequest.find = () => {
      requestsQueried = true;
      throw new Error("Inactive helper must not view requests");
    };

    const res = mockResponse();

    await getPendingRequests(
      { query: { block: "B", helperId } },
      res
    );

    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
    assert.equal(requestsQueried, false);
  } finally {
    Helper.findById = originalFindHelper;
    HelpRequest.find = originalFindRequests;
  }
});

test("Story 29 allows open requests without a helper ID", async () => {
  const originalFindRequests = HelpRequest.find;
  const originalFindHelper = Helper.findById;
  let helperLookupCalled = false;

  try {
    Helper.findById = async () => {
      helperLookupCalled = true;
      throw new Error("Helper lookup should not happen");
    };

    HelpRequest.find = () => ({
      select() { return this; },
      sort() { return this; },
      async lean() {
        return [
          {
            _id: "request123",
            currentLocation: "B Block, Floor 1",
            status: "Pending"
          }
        ];
      }
    });

    const res = mockResponse();

    await getPendingRequests(
      { query: { block: "B" } },
      res
    );

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.count, 1);
    assert.equal(helperLookupCalled, false);
  } finally {
    Helper.findById = originalFindHelper;
    HelpRequest.find = originalFindRequests;
  }
});
