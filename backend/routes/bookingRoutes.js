
import { Router } from "express";

import {
  cancelBooking,
  createBooking,
  listHelperBookings
} from "../controllers/bookingController.js";

import {
  getHelperBookings
} from "../controllers/helperBookingController.js";

const router = Router();

// Story 41 (#293): List bookings for the helper schedule.
router.get("/", listHelperBookings);

// Story 41 (#292): List bookings assigned to a specific helper.
router.get("/helper/:helperId", getHelperBookings);

// Story 39: Create a future helper booking.
router.post("/", createBooking);

// Story 43: Cancel a booking.
router.patch("/:id/cancel", cancelBooking);

export default router;
