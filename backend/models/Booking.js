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
    }
  },
  {
    timestamps: true
  }
);

const Booking =
  mongoose.models.Booking ||
  mongoose.model("Booking", bookingSchema);

export default Booking;
