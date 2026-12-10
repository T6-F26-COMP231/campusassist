import mongoose from "mongoose";

// Story 32: Campus events and the room in which each event takes place.
const eventSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    room: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const Event = mongoose.models.Event || mongoose.model("Event", eventSchema);
export default Event;
