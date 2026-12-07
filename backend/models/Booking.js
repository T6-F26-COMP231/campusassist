
import mongoose from "mongoose";

// Story 39: a booking saved for a later meeting.
// date is YYYY-MM-DD and time is HH:MM, the same values the booking form sends.

const isCalendarDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

const isTime = (value) => {
  if (!/^\d{2}:\d{2}$/.test(value)) return false;
  const [hour, minute] = value.split(":").map(Number);
  return hour <= 23 && minute <= 59;
};

const bookingSchema = new mongoose.Schema(
  {
    meetingPlace: {
      type: String,
      required: [true, "Enter a meeting place."],
      trim: true
    },

    date: {
      type: String,
      required: [true, "Choose a date."],
      trim: true,
      validate: {
        validator: isCalendarDate,
        message: "Choose a date."
      }
    },

    time: {
      type: String,
      required: [true, "Choose a time."],
      trim: true,
      validate: {
        validator: isTime,
        message: "Choose a time."
      }
    },

    description: {
      type: String,
      trim: true,
      default: ""
    },

    // Story 40: Helper assigned to this booking.
    helperId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Helper",
      default: null
    },

    assignmentStatus: {
      type: String,
      enum: ["Pending", "Assigned"],
      default: "Pending"
    },

    // Story 43: Booking lifecycle status.
    // Support both Booked and Active for compatibility.
    status: {
      type: String,
      enum: ["Booked", "Active", "Cancelled"],
      default: "Active"
    },

    // Story 43: When the booking was cancelled.
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

// Story 40: Prevent duplicate helper assignments at the same start time.
bookingSchema.index(
  { helperId: 1, date: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: {
      helperId: { $type: "objectId" }
    }
  }
);

const Booking =
  mongoose.models.Booking ||
  mongoose.model("Booking", bookingSchema);

export default Booking;
