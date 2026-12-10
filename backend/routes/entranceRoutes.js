import express from "express";
import {
  getAccessibleEntrances
} from "../controllers/entranceController.js";

const router = express.Router();

// Story 33 - Issue #339
router.get("/", getAccessibleEntrances);

export default router;