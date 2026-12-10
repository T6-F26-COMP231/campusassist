import mongoose from "mongoose";

// Story 14: Faculty directory entries and office locations.
const facultyMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    office: { type: String, required: true, trim: true },
    department: { type: String, trim: true, default: "" }
  },
  { timestamps: true }
);

const FacultyMember = mongoose.models.FacultyMember ||
  mongoose.model("FacultyMember", facultyMemberSchema);

export default FacultyMember;
