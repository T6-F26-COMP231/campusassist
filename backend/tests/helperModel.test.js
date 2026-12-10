import test from "node:test";
import assert from "node:assert/strict";
import Helper from "../models/Helper.js";

test("Story 28: Creates a valid helper account", () => {
  const helper = new Helper({
    name: "Favour Oropo",
    email: "FAVOUR@EXAMPLE.COM"
  });

  assert.equal(helper.validateSync(), undefined);
  assert.equal(helper.name, "Favour Oropo");
  assert.equal(helper.email, "favour@example.com");
  assert.equal(helper.role, "helper");
});

test("Story 28: Requires a helper name", () => {
  const helper = new Helper({
    email: "helper@example.com"
  });

  const error = helper.validateSync();
  assert.ok(error);
  assert.ok(error.errors.name);
});

test("Story 28: Requires a helper email", () => {
  const helper = new Helper({
    name: "Test Helper"
  });

  const error = helper.validateSync();
  assert.ok(error);
  assert.ok(error.errors.email);
});

test("Story 28: Trims name and email", () => {
  const helper = new Helper({
    name: "  Test Helper  ",
    email: "  TEST@EXAMPLE.COM  "
  });

  assert.equal(helper.name, "Test Helper");
  assert.equal(helper.email, "test@example.com");
});

test("Story 28: Configures a unique email index", () => {
  const emailPath = Helper.schema.path("email");

  assert.equal(emailPath.options.unique, true);
});
