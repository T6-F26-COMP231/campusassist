import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Entrance from "../models/Entrance.js";

dotenv.config({
  path: new URL("../.env", import.meta.url)
});

// Story 33 - Issue #338
// Sample records from docs/design/object-accessible-entrances.md.
// Distances represent the sample Visitor position in that diagram.
const campusEntrances = [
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
];

async function seedEntrances() {
  try {
    if (process.env.MONGODB_DB_NAME !== "campusassist_test") {
      throw new Error(
        "Seeding stopped: database must be campusassist_test"
      );
    }

    await connectDB();

    const databaseName = mongoose.connection.db.databaseName;

    if (databaseName !== "campusassist_test") {
      throw new Error(`Unexpected database: ${databaseName}`);
    }

    console.log("Connected to test database:", databaseName);

    // Validate all sample records before saving any of them.
    for (const entrance of campusEntrances) {
      await new Entrance(entrance).validate();
    }

    // Update existing sample records or insert them without duplicates.
    for (const entrance of campusEntrances) {
      await Entrance.updateOne(
        { entranceId: entrance.entranceId },
        { $set: entrance },
        {
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true
        }
      );

      console.log(`Saved: ${entrance.name}`);
    }

    console.log("Campus entrances seeded successfully.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedEntrances();