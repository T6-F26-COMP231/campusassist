import assert from "node:assert/strict";
import { test } from "node:test";
import mongoose from "mongoose";

import HelpRequest from "../models/HelpRequest.js";
import { createHelpRequest } from "../controllers/helpRequestController.js";
import { getHelpRequestStatus } from "../controllers/helpRequestStatusController.js";

const REQUEST_ID = new mongoose.Types.ObjectId().toString();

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

function guestInput() {
  return {
    currentLocation: "B Block entrance",
    description: "Need help finding the library",
    assistanceType: "Standard Guiding"
  };
}

function savedGuestRequest() {
  return {
    _id: REQUEST_ID,
    userId: null,
    helperId: null,
    currentLocation: "B Block entrance",
    description: "Need help finding the library",
    assistanceType: "Standard Guiding",
    status: "Pending"
  };
}

// Task #332: Guest submissions without an account.

test("Story 34 allows a guest to submit without a user ID", async (t) => {
  t.mock.method(HelpRequest, "create", async (input) => {
    assert.equal(input.userId, undefined);
    assert.equal(input.currentLocation, "B Block entrance");
    assert.equal(input.assistanceType, "Standard Guiding");
    assert.equal(input.helperId, null);
    assert.equal(input.status, "Pending");

    return savedGuestRequest();
  });

  const res = mockResponse();

  await createHelpRequest(
    { body: guestInput() },
    res
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.success, true);
  assert.equal(res.body.request.userId, null);
  assert.equal(res.body.request.status, "Pending");
});

test("Story 34 keeps guest user ID optional in the schema", () => {
  const request = new HelpRequest(guestInput());

  assert.equal(request.userId, null);
  assert.equal(request.helperId, null);
  assert.equal(request.status, "Pending");

  const error = request.validateSync();
  assert.equal(error, undefined);
});

test("Story 34 rejects a guest request without a location", async () => {
  const res = mockResponse();

  await createHelpRequest(
    {
      body: {
        currentLocation: "",
        assistanceType: "Standard Guiding"
      }
    },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("Story 34 rejects an invalid assistance type", async () => {
  const res = mockResponse();

  await createHelpRequest(
    {
      body: {
        currentLocation: "A Block",
        assistanceType: "Unknown Type"
      }
    },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("Story 34 accepts a guest request without a description", async (t) => {
  t.mock.method(HelpRequest, "create", async (input) => {
    assert.equal(input.description, "");
    assert.equal(input.userId, undefined);
    return { ...savedGuestRequest(), description: "" };
  });

  const res = mockResponse();

  await createHelpRequest(
    {
      body: {
        currentLocation: "C Block",
        assistanceType: "Mobility Assistance"
      }
    },
    res
  );

  assert.equal(res.statusCode, 201);
  assert.equal(res.body.success, true);
});

// Task #333: Guest status lookup using a request ID.

test("Story 34 lets a guest retrieve their request status without an account", async (t) => {
  const guest = savedGuestRequest();

  t.mock.method(HelpRequest, "findById", (id) => {
    assert.equal(id, REQUEST_ID);

    return {
      select(fields) {
        assert.match(fields, /status/);
        return {
          async lean() {
            return guest;
          }
        };
      }
    };
  });

  const res = mockResponse();

  await getHelpRequestStatus(
    { params: { id: REQUEST_ID } },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.request.userId, null);
  assert.equal(res.body.request.status, "Pending");
});

test("Story 34 returns an updated status for a guest request", async (t) => {
  t.mock.method(HelpRequest, "findById", () => ({
    select() {
      return {
        async lean() {
          return {
            ...savedGuestRequest(),
            status: "Accepted"
          };
        }
      };
    }
  }));

  const res = mockResponse();

  await getHelpRequestStatus(
    { params: { id: REQUEST_ID } },
    res
  );

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.request.status, "Accepted");
});

test("Story 34 rejects an invalid guest request ID", async () => {
  const res = mockResponse();

  await getHelpRequestStatus(
    { params: { id: "invalid-id" } },
    res
  );

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, "Invalid help request ID");
});

test("Story 34 returns 404 when a guest request does not exist", async (t) => {
  t.mock.method(HelpRequest, "findById", () => ({
    select() {
      return {
        async lean() {
          return null;
        }
      };
    }
  }));

  const res = mockResponse();

  await getHelpRequestStatus(
    { params: { id: REQUEST_ID } },
    res
  );

  assert.equal(res.statusCode, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.message, "Help request not found");
});
