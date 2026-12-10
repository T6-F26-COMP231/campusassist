import mongoose from "mongoose";

// Story 14: a faculty directory entry. Story 30 refuses an empty office.
export const EMPTY_OFFICE_MESSAGE =
  "An entry without a location is not saved. Tell us the office location.";

export const NAME_REQUIRED_MESSAGE = "Enter the faculty member's name.";

const directoryEntrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, NAME_REQUIRED_MESSAGE],
      trim: true
    },

    title: {
      type: String,
      trim: true,
      default: ""
    },

    officeLocation: {
      type: String,
      required: [true, EMPTY_OFFICE_MESSAGE],
      trim: true
    }
  },
  {
    timestamps: true
  }
);

directoryEntrySchema.path("name").validate(function requiredName(value) {
  return value.length > 0;
}, NAME_REQUIRED_MESSAGE);

directoryEntrySchema.path("officeLocation").validate(function requiredOffice(value) {
  return value.length > 0;
}, EMPTY_OFFICE_MESSAGE);

const DirectoryEntry =
  mongoose.models.DirectoryEntry ||
  mongoose.model("DirectoryEntry", directoryEntrySchema);

export default DirectoryEntry;
