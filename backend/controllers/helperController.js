import mongoose from "mongoose";
import Helper from "../models/Helper.js";

// Story 28: Add a helper and reject duplicate email addresses.
export async function createHelper(req, res) {
  try {
    const { name, email } = req.body || {};

    const helperName =
      typeof name === "string" ? name.trim() : "";

    const helperEmail =
      typeof email === "string"
        ? email.trim().toLowerCase()
        : "";

    if (!helperName || !helperEmail) {
      return res.status(400).json({
        success: false,
        message: "Helper name and email are required."
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(helperEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address."
      });
    }

    // Check whether this helper email already exists.
    const existingHelper = await Helper.findOne({
      email: helperEmail
    });

    if (existingHelper) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    const helper = await Helper.create({
      name: helperName,
      email: helperEmail,
      role: "helper"
    });

    return res.status(201).json({
      success: true,
      message: "Helper account created successfully.",
      helper
    });

  } catch (error) {
    // A unique email index also protects against concurrent requests.
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists."
      });
    }

    console.error(
      "Error creating helper account:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to create helper account."
    });
  }
}

// Story 29 (#261): Deactivate an existing helper account.
export async function deactivateHelper(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid helper account ID."
      });
    }

    const helper = await Helper.findById(id);

    if (!helper) {
      return res.status(404).json({
        success: false,
        message: "Helper account not found."
      });
    }

    if (helper.isActive === false) {
      return res.status(409).json({
        success: false,
        message: "This helper account is already deactivated."
      });
    }

    helper.isActive = false;
    await helper.save();

    return res.status(200).json({
      success: true,
      message: "Helper account deactivated successfully.",
      helper
    });

  } catch (error) {
    console.error("Error deactivating helper:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to deactivate helper account."
    });
  }
}

// Story 29 (#263): Retrieve helper accounts for the Administrator.
export async function getHelpers(req, res) {
  try {
    const helpers = await Helper.find({})
      .select("name email isActive")
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: helpers.length,
      helpers: helpers.map((helper) => ({
        id: String(helper._id),
        name: helper.name,
        email: helper.email,
        active: helper.isActive !== false
      }))
    });
  } catch (error) {
    console.error("Error retrieving helpers:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to load helper accounts."
    });
  }
}
