import mongoose from "mongoose";
import HelpRequest from "../models/HelpRequest.js";

// Story 22 (#320): Allow the assigned helper to complete a request.
export async function completeHelpRequest(req, res) {
  try {
    const { id } = req.params;
    const { helperId } = req.body || {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid help request ID."
      });
    }

    if (!helperId || !mongoose.isValidObjectId(helperId)) {
      return res.status(400).json({
        success: false,
        message: "A valid helper ID is required."
      });
    }

    // Atomically complete only an active request
    // assigned to this helper.
    const request = await HelpRequest.findOneAndUpdate(
      {
        _id: id,
        helperId,
        status: {
          $in: ["Accepted", "On the Way", "Arrived"]
        }
      },
      {
        $set: { status: "Completed" }
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (request) {
      return res.status(200).json({
        success: true,
        message: "Help request completed successfully.",
        request
      });
    }

    const existing = await HelpRequest.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Help request not found."
      });
    }

    if (existing.status === "Completed") {
      return res.status(409).json({
        success: false,
        message: "This request is already completed."
      });
    }

    if (existing.status === "Cancelled") {
      return res.status(409).json({
        success: false,
        message: "A cancelled request cannot be completed."
      });
    }

    if (String(existing.helperId) !== String(helperId)) {
      return res.status(403).json({
        success: false,
        message: "Only the assigned helper can complete this request."
      });
    }

    return res.status(409).json({
      success: false,
      message: "This request cannot be completed in its current status."
    });

  } catch (error) {
    console.error(
      "Error completing help request:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to complete help request."
    });
  }
}
