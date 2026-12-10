import Entrance from "../models/Entrance.js";

// Story 33 - Issue #339
// Uses the sample distances from the entrance object diagram.
export async function getAccessibleEntrances(req, res) {
  try {
    const entrances = await Entrance.find({
      accessible: true
    })
      .sort({ metres: 1, entranceId: 1 })
      .select("entranceId name building accessible metres -_id")
      .lean();

    return res.status(200).json({
      success: true,
      entrances
    });
  } catch (error) {
    console.error("Failed to load accessible entrances:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load accessible entrances."
    });
  }
}