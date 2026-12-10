import assert from "node:assert/strict";
import { before, after, test } from "node:test";
import { randomUUID } from "node:crypto";
import { config } from "dotenv";
import mongoose from "mongoose";
import Entrance from "../models/Entrance.js";
import {
  campusEntrances,
  seedEntranceRecords
} from "../scripts/entranceSeedData.js";

config({ path: new URL("../.env", import.meta.url) });

const collectionName =
  `entrance_test_${randomUUID().replaceAll("-", "")}`;

let TestEntrance;

const validEntrance = {
  entranceId: "testEntrance",
  name: "Test entrance",
  building: "Test Building",
  accessible: true,
  metres: 40
};

before(async () => {
  assert.ok(process.env.MONGODB_URI, "MONGODB_URI is required.");
  assert.equal(process.env.MONGODB_DB_NAME, "campusassist_test");

  await mongoose.connect(process.env.MONGODB_URI, {
    dbName: "campusassist_test",
    serverSelectionTimeoutMS: 10000
  });

  assert.equal(mongoose.connection.name, "campusassist_test");

  TestEntrance = mongoose.model(
    "EntranceModelSeedTest",
    Entrance.schema.clone(),
    collectionName
  );

  // Wait for the unique entranceId index before testing duplicates.
  await TestEntrance.init();
});

after(async () => {
  try {
    if (TestEntrance && mongoose.connection.readyState === 1) {
      assert.equal(mongoose.connection.name, "campusassist_test");
      assert.equal(TestEntrance.collection.name, collectionName);
      await TestEntrance.collection.drop().catch((error) => {
        if (error.code !== 26) throw error;
      });
    }
  } finally {
    await mongoose.disconnect();
  }
});

test("the entrance model requires every specified field", () => {
  for (const field of [
    "entranceId", "name", "building", "accessible", "metres"
  ]) {
    const record = { ...validEntrance };
    delete record[field];

    const error = new Entrance(record).validateSync();
    assert.ok(error?.errors[field], `${field} must be required.`);
  }
});

test("the entrance model rejects negative metres", () => {
  const error = new Entrance({
    ...validEntrance,
    metres: -1
  }).validateSync();

  assert.ok(error?.errors.metres);
});

test("the entrance model accepts zero metres and accessible false", () => {
  const error = new Entrance({
    ...validEntrance,
    metres: 0,
    accessible: false
  }).validateSync();

  assert.equal(error, undefined);
});

test("the database rejects a duplicate entranceId", async () => {
  const record = {
    ...validEntrance,
    entranceId: "duplicate-check"
  };

  try {
    await TestEntrance.create(record);

    await assert.rejects(
      TestEntrance.create(record),
      (error) => error.code === 11000
    );
  } finally {
    await TestEntrance.deleteMany({
      entranceId: record.entranceId
    });
  }
});

test("the seed saves the four expected sample records", async () => {
  assert.deepEqual(campusEntrances, [
    {
      entranceId: "northRamp",
      name: "North ramp",
      building: "A Block",
      accessible: true,
      metres: 40
    },
    {
      entranceId: "eastDoors",
      name: "East doors",
      building: "A Block",
      accessible: true,
      metres: 90
    },
    {
      entranceId: "mainDoors",
      name: "Main doors",
      building: "B Block",
      accessible: true,
      metres: 120
    },
    {
      entranceId: "stepEntrance",
      name: "Step entrance",
      building: "C Block",
      accessible: false,
      metres: 20
    }
  ]);

  const count = await seedEntranceRecords(TestEntrance);
  assert.equal(count, 4);

  for (const expected of campusEntrances) {
    const saved = await TestEntrance.findOne({
      entranceId: expected.entranceId
    })
      .select("entranceId name building accessible metres -_id")
      .lean();

    assert.deepEqual(saved, expected);
  }

  assert.equal(await TestEntrance.countDocuments(), 4);
});

test("seeding twice updates records without duplicates", async () => {
  await seedEntranceRecords(TestEntrance);

  await TestEntrance.updateOne(
    { entranceId: "northRamp" },
    { $set: { metres: 999 } }
  );

  await seedEntranceRecords(TestEntrance);

  assert.equal(await TestEntrance.countDocuments(), 4);

  const restored = await TestEntrance.findOne({
    entranceId: "northRamp"
  }).lean();

  assert.equal(restored.metres, 40);
});

test("the seed validates all records before saving any", async () => {
  const records = [
    { ...validEntrance, entranceId: "must-not-save" },
    { ...validEntrance, entranceId: "invalid-record", metres: -1 }
  ];

  await assert.rejects(
    seedEntranceRecords(TestEntrance, records),
    (error) => error.name === "ValidationError"
  );

  assert.equal(
    await TestEntrance.countDocuments({
      entranceId: { $in: ["must-not-save", "invalid-record"] }
    }),
    0
  );
});