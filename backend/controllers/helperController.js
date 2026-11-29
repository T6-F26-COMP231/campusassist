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
