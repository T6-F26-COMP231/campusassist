import { Router } from "express";
import { createBooking } from "../controllers/bookingController.js";

const router = Router();

// Story 39: Create a future helper booking.
router.post("/", createBooking);

export default router;
