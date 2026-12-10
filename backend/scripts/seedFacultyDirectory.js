import "dotenv/config";
import mongoose from "mongoose";
import DirectoryEntry from "../models/DirectoryEntry.js";
import { FACULTY_DIRECTORY } from "../data/facultyDirectory.js";

async function seedFacultyDirectory() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      dbName: process.env.MONGODB_DB_NAME
    });

    console.log("Connected to:", mongoose.connection.name);

    let added = 0;
    let existing = 0;

    for (const person of FACULTY_DIRECTORY) {
      const result = await DirectoryEntry.updateOne(
        { name: person.name },
        {
          $set: {
            title: person.title,
            officeLocation: person.officeLocation
          }
        },
        { upsert: true, runValidators: true }
      );

      if (result.upsertedCount) {
        added++;
      } else {
        existing++;
      }
    }

    console.log("Faculty records added:", added);
    console.log("Faculty records updated or already existing:", existing);
  } catch (error) {
    console.error("Faculty seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedFacultyDirectory();
