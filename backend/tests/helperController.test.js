import test from "node:test";
import assert from "node:assert/strict";
import { createHelper } from "../controllers/helperController.js";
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

async function runCreateHelper(body) {
  const res = mockResponse();
  await createHelper({ body }, res);
  return res;
}

test("Story 28 creates a helper account", async () => {
  const originalFind = Helper.findOne;
  const originalCreate = Helper.create;

  try {
    Helper.findOne = async () => null;
    Helper.create = async (data) => ({
      _id: "helper123",
      ...data
    });

    const res = await runCreateHelper({
      name: "Test Helper",
      email: "helper@example.com"
    });

    assert.equal(res.statusCode, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.helper.name, "Test Helper");
    assert.equal(res.body.helper.email, "helper@example.com");
    assert.equal(res.body.helper.role, "helper");
  } finally {
    Helper.findOne = originalFind;
    Helper.create = originalCreate;
  }
});

test("Story 28 rejects missing helper name", async () => {
  const res = await runCreateHelper({
    email: "helper@example.com"
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("Story 28 rejects missing helper email", async () => {
  const res = await runCreateHelper({
    name: "Test Helper"
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("Story 28 rejects invalid email format", async () => {
  const res = await runCreateHelper({
    name: "Test Helper",
    email: "invalid-email"
  });

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.message, "Enter a valid email address.");
});

test("Story 28 normalizes helper information", async () => {
  const originalFind = Helper.findOne;
  const originalCreate = Helper.create;
  let savedData;

  try {
    Helper.findOne = async () => null;
    Helper.create = async (data) => {
      savedData = data;
      return { _id: "helper123", ...data };
    };

    const res = await runCreateHelper({
      name: "  Test Helper  ",
      email: "  HELPER@EXAMPLE.COM  "
    });

    assert.equal(res.statusCode, 201);
    assert.equal(savedData.name, "Test Helper");
    assert.equal(savedData.email, "helper@example.com");
  } finally {
    Helper.findOne = originalFind;
    Helper.create = originalCreate;
  }
});

test("Story 28 rejects an email already registered", async () => {
  const originalFind = Helper.findOne;
  const originalCreate = Helper.create;
  let createCalled = false;

  try {
    Helper.findOne = async () => ({
      _id: "existing123",
      email: "helper@example.com"
    });

    Helper.create = async () => {
      createCalled = true;
    };

    const res = await runCreateHelper({
      name: "Another Helper",
      email: "helper@example.com"
    });

    assert.equal(res.statusCode, 409);
    assert.equal(res.body.success, false);
    assert.equal(
      res.body.message,
      "An account with this email already exists."
    );
    assert.equal(createCalled, false);
  } finally {
    Helper.findOne = originalFind;
    Helper.create = originalCreate;
  }
});

test("Story 28 checks duplicate emails without case sensitivity", async () => {
  const originalFind = Helper.findOne;
  const originalCreate = Helper.create;
  let searchedEmail;

  try {
    Helper.findOne = async (filter) => {
      searchedEmail = filter.email;
      return { email: "helper@example.com" };
    };

    Helper.create = async () => {
      throw new Error("Should not create duplicate account");
    };

    const res = await runCreateHelper({
      name: "Test Helper",
      email: "  HELPER@EXAMPLE.COM  "
    });

    assert.equal(searchedEmail, "helper@example.com");
    assert.equal(res.statusCode, 409);
  } finally {
    Helper.findOne = originalFind;
    Helper.create = originalCreate;
  }
});

test("Story 28 handles MongoDB duplicate key errors", async () => {
  const originalFind = Helper.findOne;
  const originalCreate = Helper.create;

  try {
    Helper.findOne = async () => null;
    Helper.create = async () => {
      const error = new Error("Duplicate key");
      error.code = 11000;
      throw error;
    };

    const res = await runCreateHelper({
      name: "Test Helper",
      email: "helper@example.com"
    });

    assert.equal(res.statusCode, 409);
    assert.equal(
      res.body.message,
      "An account with this email already exists."
    );
  } finally {
    Helper.findOne = originalFind;
    Helper.create = originalCreate;
  }
});

test("Story 28 handles database errors", async () => {
  const originalFind = Helper.findOne;

  try {
    Helper.findOne = async () => {
      throw new Error("Database unavailable");
    };

    const res = await runCreateHelper({
      name: "Test Helper",
      email: "helper@example.com"
    });

    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
  } finally {
    Helper.findOne = originalFind;
  }
});
