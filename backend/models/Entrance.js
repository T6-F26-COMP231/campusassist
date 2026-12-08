import mongoose from "mongoose";

// Story 33 - Issue #338
// Sample entrance fields match the object diagram in #337.
const entranceSchema = new mongoose.Schema(
  {
    entranceId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    building: {
      type: String,
      required: true,
      trim: true
    },

    accessible: {
      type: Boolean,
      required: true
    },

    // Sample distance from the Visitor in the object diagram.
    metres: {
      type: Number,
      required: true,
      min: 0
    }
  },
  {
    timestamps: true
  }
);

const Entrance =
  mongoose.models.Entrance ||
  mongoose.model("Entrance", entranceSchema);

export default Entrance;