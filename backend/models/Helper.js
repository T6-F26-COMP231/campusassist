
import mongoose from "mongoose";

// Story 28 - Helper account model.
const helperSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },

    role: {
      type: String,
      enum: ["helper"],
      default: "helper"
    },

    isActive: {
      type: Boolean,
      default: true,
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Helper =
  mongoose.models.Helper ||
  mongoose.model("Helper", helperSchema);

export default Helper;
