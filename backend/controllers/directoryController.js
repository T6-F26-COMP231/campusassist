import FacultyMember from "../models/FacultyMember.js";

// Story 14: GET /api/directory returns real faculty entries from MongoDB.
export async function getDirectory(req, res) {
  try {
    const records = await FacultyMember.find({})
      .select("name office department")
      .sort({ name: 1 })
      .lean();

    const entries = records
      .filter((person) => typeof person.name === "string" && person.name.trim() &&
        typeof person.office === "string" && person.office.trim())
      .map((person) => ({
        id: String(person._id),
        name: person.name,
        office: person.office,
        department: person.department || ""
      }));

    return res.status(200).json({ success: true, entries });
  } catch (error) {
    console.error("Error loading faculty directory:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load faculty directory"
    });
  }
}
