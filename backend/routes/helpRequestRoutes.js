
import { Router } from "express";

import {
  getPendingRequests,
  acceptHelpRequest,
  createHelpRequest
} from "../controllers/helpRequestController.js";

import {
  getHelpRequestStatus,
  updateHelpRequestStatus
} from "../controllers/helpRequestStatusController.js";

import {
  sendHelpRequestMessage,
  getHelpRequestMessages
} from "../controllers/messageController.js";

import { cancelHelpRequest } from "../controllers/helpRequestCancelController.js";
import { completeHelpRequest } from "../controllers/helpRequestCompleteController.js";

const router = Router();

// Story 8: Submit help request
router.post("/", createHelpRequest);

// Story 17: Retrieve pending requests
router.get("/pending", getPendingRequests);

// Story 18: Accept request
router.patch("/:id/accept", acceptHelpRequest);

// Story 9 (#298): Cancel a help request.
router.patch("/:id/cancel", cancelHelpRequest);

// Story 22 (#320): Complete an assigned help request.
router.patch("/:id/complete", completeHelpRequest);

// Story 10: Retrieve request status
router.get("/:id/status", getHelpRequestStatus);

// Story 20 (#307): Update helper request status
router.patch("/:id/status", updateHelpRequestStatus);

// Story 11: Send and retrieve messages for a help request
router.post("/:id/messages", sendHelpRequestMessage);
router.get("/:id/messages", getHelpRequestMessages);

export default router;
