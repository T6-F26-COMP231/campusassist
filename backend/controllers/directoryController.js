import mongoose from "mongoose";
import DirectoryEntry, { EMPTY_OFFICE_MESSAGE } from "../models/DirectoryEntry.js";

// Story 14: GET /api/directory returns faculty entries from MongoDB.
export async function getDirectory(req, res) {
  try {
    const records = await DirectoryEntry.find({})
      .select("name title officeLocation")
      .sort({ name: 1 })
      .lean();

    const entries = records
      .filter(
        (person) =>
          typeof person.name === "string" &&
          person.name.trim() &&
          typeof person.officeLocation === "string" &&
          person.officeLocation.trim()
      )
      .map((person) => ({
        id: String(person._id),
        name: person.name,
        office: person.officeLocation,
        department: person.title || ""
      }));

    return res.status(200).json({
      success: true,
      entries
    });
  } catch (error) {
    console.error("Error loading faculty directory:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load faculty directory."
    });
  }
}

// Story 30: update a faculty office without affecting other directory entries.
export async function updateDirectoryEntry(req, res) {
  const id = req.params?.id;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ success: false, message: "Choose a valid directory entry." });
  }

  const officeLocation = typeof req.body?.officeLocation === "string"
    ? req.body.officeLocation.trim() : "";
  if (!officeLocation) {
    return res.status(400).json({ success: false, message: EMPTY_OFFICE_MESSAGE });
  }

  try {
    const entry = await DirectoryEntry.findByIdAndUpdate(
      id,
      { $set: { officeLocation } },
      { new: true, runValidators: true }
    );
    if (!entry) return res.status(404).json({ success: false, message: "Directory entry not found." });
    return res.status(200).json({ success: true, entry: {
      id: String(entry._id), name: entry.name,
      office: entry.officeLocation, department: entry.title || ""
    } });
  } catch (error) {
    console.error("Error updating directory entry:", error.message);
    return res.status(500).json({ success: false, message: "Unable to update directory entry." });
  }
}
