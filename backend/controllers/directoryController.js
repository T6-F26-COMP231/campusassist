import DirectoryEntry from "../models/DirectoryEntry.js";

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
