import { Router } from "express";
import { getDirectory } from "../controllers/directoryController.js";

const router = Router();
router.get("/", getDirectory);
export default router;
