import mongoose from "mongoose";
import Booking from "../models/Booking.js";
import Helper from "../models/Helper.js";

// Story 41 (#292): List bookings assigned to a helper.
export async function getHelperBookings(req, res) {
  try {
    const { helperId } = req.params;

    if (!mongoose.isValidObjectId(helperId)) {
      return res.status(400).json({
        success: false,
        message: "A valid helper ID is required."
      });
    }

    const helper = await Helper.findById(helperId);

    if (!helper) {
      return res.status(404).json({
        success: false,
        message: "Helper account not found."
      });
    }

    const bookings = await Booking.find({
      helperId,
      status: { $ne: "Cancelled" }
    })
      .sort({ date: 1, time: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings: bookings.map((booking) => ({
        id: String(booking._id),
        date: booking.date,
        time: booking.time,
        meetingPlace: booking.meetingPlace,
        description: booking.description || "",
        status: booking.status || booking.assignmentStatus || "Assigned"
      }))
    });
  } catch (error) {
    console.error("Error retrieving helper bookings:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load assigned bookings."
    });
  }
}
