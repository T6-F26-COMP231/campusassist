import { Router } from "express";
import { createHelper } from "../controllers/helperController.js";

const router = Router();

// Story 28: Add a new helper account.
router.post("/", createHelper);

export default router;
