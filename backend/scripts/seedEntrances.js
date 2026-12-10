import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import Entrance from "../models/Entrance.js";
import { seedEntranceRecords } from "./entranceSeedData.js";

dotenv.config({
  path: new URL("../.env", import.meta.url)
});

// Story 33 - Issue #338
// Seed only the designated test database.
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

    const count = await seedEntranceRecords(Entrance);

    console.log(`Campus entrances seeded successfully: ${count} records.`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedEntrances();