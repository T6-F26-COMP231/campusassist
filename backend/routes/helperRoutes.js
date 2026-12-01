import { Router } from "express";
import {
  createHelper,
  deactivateHelper,
  getHelpers
} from "../controllers/helperController.js";

const router = Router();

// Story 28: Add a new helper account.
router.post("/", createHelper);

// Story 29: List helper accounts for the Administrator.
router.get("/", getHelpers);

// Story 29: Deactivate a helper account.
router.patch("/:id/deactivate", deactivateHelper);

export default router;
