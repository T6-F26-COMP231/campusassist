import Event from "../models/Event.js";

// Story 32: GET /api/events — return database events for the visitor search.
export async function getEvents(req, res) {
  try {
    const records = await Event.find({})
      .select("name room")
      .sort({ name: 1 })
      .lean();

    const events = records
      .filter((event) => event.name?.trim() && event.room?.trim())
      .map((event) => ({
        id: String(event._id),
        name: event.name,
        room: event.room
      }));

    return res.status(200).json({ success: true, events });
  } catch (error) {
    console.error("Error loading events:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load events"
    });
  }
}
