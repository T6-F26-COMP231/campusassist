import { Router } from "express";
import { getResourceOffices } from "../controllers/resourceOfficeController.js";

const router = Router();
router.get("/", getResourceOffices);
export default router;
