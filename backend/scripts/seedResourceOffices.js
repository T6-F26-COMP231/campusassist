import "dotenv/config";
import mongoose from "mongoose";
import ResourceOffice from "../models/ResourceOffice.js";
import { RESOURCE_OFFICES } from "../data/resourceOffices.js";

async function main() {
  if (!process.env.MONGODB_URI || !process.env.MONGODB_DB_NAME) {
    throw new Error("MONGODB_URI and MONGODB_DB_NAME are required");
  }
  await mongoose.connect(process.env.MONGODB_URI, { dbName: process.env.MONGODB_DB_NAME });
  console.log("Database:", mongoose.connection.name);
  for (const office of RESOURCE_OFFICES) {
    await ResourceOffice.updateOne({ name: office.name }, { $set: office },
      { upsert: true, runValidators: true });
  }
  console.log(`Seeded or updated ${RESOURCE_OFFICES.length} verified resource offices.`);
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
