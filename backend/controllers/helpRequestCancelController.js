import mongoose from "mongoose";
import HelpRequest from "../models/HelpRequest.js";

// Story 9 (#298, #300): Cancel a request that is not completed.
export async function cancelHelpRequest(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid help request ID."
      });
    }

    // Atomically cancel an active request.
    const request = await HelpRequest.findOneAndUpdate(
      {
        _id: id,
        status: {
          $in: ["Pending", "Accepted", "On the Way", "Arrived"]
        }
      },
      {
        $set: {
          status: "Cancelled"
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (request) {
      return res.status(200).json({
        success: true,
        message: "Help request cancelled successfully.",
        request
      });
    }

    // Explain why the request could not be cancelled.
    const existing = await HelpRequest.findById(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Help request not found."
      });
    }

    if (existing.status === "Cancelled") {
      return res.status(409).json({
        success: false,
        message: "This request is already cancelled."
      });
    }

    if (existing.status === "Completed") {
      return res.status(409).json({
        success: false,
        message: "A completed request cannot be cancelled."
      });
    }

    return res.status(409).json({
      success: false,
      message: "This request cannot be cancelled in its current status."
    });

  } catch (error) {
    console.error("Error cancelling help request:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel help request."
    });
  }
}
