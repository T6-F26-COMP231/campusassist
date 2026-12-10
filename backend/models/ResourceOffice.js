import mongoose from "mongoose";

// Story 15: campus service offices with optional exact MazeMap destination IDs.
const resourceOfficeSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  where: { type: String, required: true, trim: true },
  services: { type: String, default: "", trim: true },
  routePlaceId: { type: String, default: "", trim: true }
}, { timestamps: true });

const ResourceOffice = mongoose.models.ResourceOffice ||
  mongoose.model("ResourceOffice", resourceOfficeSchema);
export default ResourceOffice;
