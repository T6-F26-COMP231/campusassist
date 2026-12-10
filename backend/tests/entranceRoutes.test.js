import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import express from "express";
import mongoose from "mongoose";
import Entrance from "../models/Entrance.js";
import entranceRoutes from "../routes/entranceRoutes.js";

config({ path: new URL("../.env", import.meta.url) });

const prefix = `TEST-${randomUUID()}`;
const ids = {
  far: `${prefix}-FAR`,
  a: `${prefix}-A`,
  b: `${prefix}-B`,
  blocked: `${prefix}-BLOCKED`
};
const createdIds = Object.values(ids);

let server;
let baseUrl;
let databaseReady = false;

before(async () => {
  assert.ok(process.env.MONGODB_URI, "MONGODB_URI is required.");
  assert.equal(
    process.env.MONGODB_DB_NAME,
    "campusassist_test",
    "These tests must use campusassist_test."
  );

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: "campusassist_test",
    serverSelectionTimeoutMS: 10000
  });

  assert.equal(mongoose.connection.name, "campusassist_test");
  databaseReady = true;

  // Insert out of distance and ID order.
  await Entrance.create([
    {
      entranceId: ids.far,
      name: "Test far entrance",
      building: "Test Building",
      accessible: true,
      metres: 120
    },
    {
      entranceId: ids.b,
      name: "Test entrance B",
      building: "Test Building",
      accessible: true,
      metres: 40
    },
    {
      entranceId: ids.blocked,
      name: "Test inaccessible entrance",
      building: "Test Building",
      accessible: false,
      metres: 5
    },
    {
      entranceId: ids.a,
      name: "Test entrance A",
      building: "Test Building",
      accessible: true,
      metres: 40
    }
  ]);

  const app = express();
  app.use("/api/entrances", entranceRoutes);

  await new Promise((resolve, reject) => {
    server = app.listen(0, "127.0.0.1", resolve);
    server.once("error", reject);
  });

  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  try {
    if (server?.listening) {
      await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  } finally {
    try {
      if (databaseReady && mongoose.connection.readyState === 1) {
        assert.equal(mongoose.connection.name, "campusassist_test");

        // Leave all pre-existing entrance records untouched.
        await Entrance.deleteMany({
          entranceId: { $in: createdIds }
        });
      }
    } finally {
      await mongoose.disconnect();
    }
  }
});

async function getEntrances() {
  const response = await fetch(`${baseUrl}/api/entrances`);
  assert.equal(response.status, 200);

  const body = await response.json();
  assert.equal(body.success, true);
  assert.ok(Array.isArray(body.entrances));

  return body.entrances;
}

test("GET /api/entrances returns closest entrances first", async () => {
  const entrances = await getEntrances();

  for (let index = 1; index < entrances.length; index++) {
    assert.ok(
      entrances[index - 1].metres <= entrances[index].metres,
      "Distances must be in ascending order."
    );
  }

  const fixtures = entrances.filter((entry) =>
    createdIds.includes(entry.entranceId)
  );

  assert.deepEqual(
    fixtures.map((entry) => entry.metres),
    [40, 40, 120]
  );
});

test("GET /api/entrances orders equal distances by entrance ID", async () => {
  const entrances = await getEntrances();

  const tiedFixtures = entrances.filter((entry) =>
    entry.entranceId === ids.a || entry.entranceId === ids.b
  );

  assert.deepEqual(
    tiedFixtures.map((entry) => entry.entranceId),
    [ids.a, ids.b]
  );
});

test("GET /api/entrances excludes inaccessible entrances", async () => {
  const entrances = await getEntrances();

  assert.ok(entrances.every((entry) => entry.accessible === true));
  assert.equal(
    entrances.some((entry) => entry.entranceId === ids.blocked),
    false
  );

  for (const id of [ids.a, ids.b, ids.far]) {
    assert.ok(entrances.some((entry) => entry.entranceId === id));
  }
});