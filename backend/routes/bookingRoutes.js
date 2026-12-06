import { Router } from "express";
import {
  cancelBooking,
  createBooking
} from "../controllers/bookingController.js";

const router = Router();

// Story 39: Create a future helper booking.
router.post("/", createBooking);

// Story 43: Cancel a booking.
router.patch("/:id/cancel", cancelBooking);

export default router;