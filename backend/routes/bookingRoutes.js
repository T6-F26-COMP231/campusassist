import { Router } from "express";
import { createBooking } from "../controllers/bookingController.js";
import { getHelperBookings } from "../controllers/helperBookingController.js";

const router = Router();

// Story 39: Create a future helper booking.
router.post("/", createBooking);

// Story 41 (#292): List bookings assigned to a helper.
router.get("/helper/:helperId", getHelperBookings);

export default router;
