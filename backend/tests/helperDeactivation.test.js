import test from "node:test";
import assert from "node:assert/strict";
import { deactivateHelper } from "../controllers/helperController.js";
import Helper from "../models/Helper.js";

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

function mockHelper(isActive = true) {
  return {
    _id: HELPER_ID,
    name: "Test Helper",
    email: "testhelper@example.com",
    isActive,
    async save() {
      return this;
    }
  };
}

test("Story 29 deactivates an active helper", async () => {
  const originalFind = Helper.findById;

  try {
    const helper = mockHelper(true);
    Helper.findById = async () => helper;

    const res = mockResponse();
    await deactivateHelper({ params: { id: HELPER_ID } }, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
    assert.equal(helper.isActive, false);
    assert.equal(
      res.body.message,
      "Helper account deactivated successfully."
    );
  } finally {
    Helper.findById = originalFind;
  }
});

test("Story 29 rejects an already deactivated helper", async () => {
  const originalFind = Helper.findById;

  try {
    Helper.findById = async () => mockHelper(false);

    const res = mockResponse();
    await deactivateHelper({ params: { id: HELPER_ID } }, res);

    assert.equal(res.statusCode, 409);
    assert.equal(
      res.body.message,
      "This helper account is already deactivated."
    );
  } finally {
    Helper.findById = originalFind;
  }
});

test("Story 29 returns 404 for an unknown helper", async () => {
  const originalFind = Helper.findById;

  try {
    Helper.findById = async () => null;

    const res = mockResponse();
    await deactivateHelper({ params: { id: HELPER_ID } }, res);

    assert.equal(res.statusCode, 404);
    assert.equal(res.body.message, "Helper account not found.");
  } finally {
    Helper.findById = originalFind;
  }
});

test("Story 29 rejects an invalid helper ID", async () => {
  const res = mockResponse();

  await deactivateHelper({ params: { id: "invalid-id" } }, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Invalid helper account ID.");
});

test("Story 29 handles database failures", async () => {
  const originalFind = Helper.findById;

  try {
    Helper.findById = async () => {
      throw new Error("Database unavailable");
    };

    const res = mockResponse();
    await deactivateHelper({ params: { id: HELPER_ID } }, res);

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
    assert.equal(
      res.body.message,
      "Unable to deactivate helper account."
    );
  } finally {
    Helper.findById = originalFind;
  }
});
