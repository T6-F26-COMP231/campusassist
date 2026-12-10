import ResourceOffice from "../models/ResourceOffice.js";

// Story 15 (#364): list actual database records, never fabricate offices.
export async function getResourceOffices(req, res) {
  try {
    const records = await ResourceOffice.find({})
      .select("name where services routePlaceId")
      .sort({ name: 1 })
      .lean();
    const offices = records
      .filter((entry) => typeof entry.name === "string" && entry.name.trim() &&
        typeof entry.where === "string" && entry.where.trim())
      .map((entry) => ({
        id: String(entry._id),
        name: entry.name,
        where: entry.where,
        services: entry.services || "",
        routePlaceId: entry.routePlaceId || ""
      }));
    return res.status(200).json({ success: true, offices });
  } catch (error) {
    console.error("Error loading resource offices:", error.message);
    return res.status(500).json({ success: false, message: "Unable to load resource offices." });
  }
}
