import { Router } from "express";
import {
  getDirectory,
  updateDirectoryEntry
} from "../controllers/directoryController.js";

const router = Router();
router.get("/", getDirectory);
router.put("/:id", updateDirectoryEntry);
export default router;
