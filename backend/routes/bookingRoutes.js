import { Router } from "express";
import { createBooking, listHelperBookings } from "../controllers/bookingController.js";

const router = Router();

// Story 41: Bookings assigned to one helper.
router.get("/", listHelperBookings);

// Story 39: Create a future helper booking.
router.post("/", createBooking);

export default router;
