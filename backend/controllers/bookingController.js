import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Helper from "../models/Helper.js";

const TIME_ZONE = "America/Toronto";

// Story 39: Get the current campus date and time.
function currentCampusDateTime() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  }).formatToParts(new Date());

  const value = (type) =>
    parts.find((part) => part.type === type)?.value;

  return {
    date: `${value("year")}-${value("month")}-${value("day")}`,
    time: `${value("hour")}:${value("minute")}`
  };
}

function validDate(value) {
  if (typeof value !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validTime(value) {
  if (typeof value !== "string" ||
      !/^\d{2}:\d{2}$/.test(value)) {
    return false;
  }

  const [hour, minute] = value.split(":").map(Number);

  return hour >= 0 && hour <= 23 &&
         minute >= 0 && minute <= 59;
}

// Story 39 (#271 and #272): Create a future helper booking.
export async function createBooking(req, res) {
  try {
    const {
      meetingPlace,
      date,
      time,
      description
    } = req.body || {};

    const place =
      typeof meetingPlace === "string" ? meetingPlace.trim() : "";

    const bookingDate =
      typeof date === "string" ? date.trim() : "";

    const bookingTime =
      typeof time === "string" ? time.trim() : "";

    if (!place) {
      return res.status(400).json({
        success: false,
        message: "Enter a meeting place."
      });
    }

    if (!validDate(bookingDate)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid date."
      });
    }

    if (!validTime(bookingTime)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid time."
      });
    }

    // Story 39 (#272): Reject past campus dates and times.
    const now = currentCampusDateTime();

    if (
      bookingDate < now.date ||
      (bookingDate === now.date && bookingTime <= now.time)
    ) {
      return res.status(400).json({
        success: false,
        message: "Choose a future date and time."
      });
    }

    // Story 40 (#278): Find active helpers.
    // Older helper accounts without isActive are treated as active.
    const helpers = await Helper.find({
      isActive: { $ne: false }
    })
      .sort({ _id: 1 })
      .lean();

    const bookingDetails = {
      meetingPlace: place,
      date: bookingDate,
      time: bookingTime,
      description:
        typeof description === "string"
          ? description.trim()
          : ""
    };

    // Try each active helper until a booking can be saved.
    for (const helper of helpers) {
      try {
        // Skip helpers already booked at this exact date and time.
        const existing = await Booking.exists({
          helperId: helper._id,
          date: bookingDate,
          time: bookingTime
        });

        if (existing) continue;

        const booking = await Booking.create({
          ...bookingDetails,
          helperId: helper._id,
          assignmentStatus: "Assigned"
        });

        // Story 40 (#280): The confirmation screen expects helper.name.
        const savedBooking = {
          ...booking.toObject(),
          helper: {
            name: helper.name
          }
        };

        return res.status(201).json({
          success: true,
          message: "Helper booking saved successfully.",
          booking: savedBooking
        });

      } catch (error) {
        // A unique-index conflict means another booking claimed
        // this helper and time slot. Try the next helper.
        if (error.code === 11000) {
          continue;
        }

        throw error;
      }
    }

    // Story 40 (#279): No helper is free.
    // Do not create an unassigned booking.
    return res.status(409).json({
      success: false,
      message:
        "No helpers are available at the selected date and time. Please choose another time."
    });

  } catch (error) {
    console.error("Error creating booking:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to save helper booking."
    });
  }
}

// Story 43: Cancel a booking and free its helper for that date and time.
export async function cancelBooking(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID."
      });
    }

    const now = currentCampusDateTime();

    // One atomic update, so two requests cannot both cancel a booking.
    // Only a booking that is not cancelled and has not started can be
    // cancelled. Clearing helperId frees the helper, because the unique
    // index on helperId, date, and time only covers bookings with a helper.
    const booking = await Booking.findOneAndUpdate(
      {
        _id: id,
        status: { $ne: "Cancelled" },
        $or: [
          { date: { $gt: now.date } },
          { date: now.date, time: { $gt: now.time } }
        ]
      },
      {
        $set: {
          status: "Cancelled",
          cancelledAt: new Date(),
          helperId: null
        }
      },
      { new: true }
    );

    if (booking) {
      return res.status(200).json({
        success: true,
        message: "Booking cancelled successfully.",
        booking
      });
    }

    // Nothing changed. Find out why, so the Campus User sees the right message.
    const existing = await Booking.findById(id).select("status").lean();

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Booking not found."
      });
    }

    if (existing.status === "Cancelled") {
      return res.status(409).json({
        success: false,
        message: "This booking is already cancelled."
      });
    }

    return res.status(409).json({
      success: false,
      message: "This booking has already started and cannot be cancelled."
    });

  } catch (error) {
    console.error("Error cancelling booking:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel booking."
    });
  }
}