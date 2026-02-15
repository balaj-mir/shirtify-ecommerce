const express = require("express");
const Feedback = require("../models/Feedback");

const router = express.Router();

// Validation helper
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// @route   POST /api/feedback/submit
// @desc    Submit feedback form
// @access  Public
router.post("/submit", async (req, res) => {
  try {
    const { purpose, rating, subject, fullName, email, message, screenshot } = req.body;

    // Validation
    if (!purpose || !rating || !subject || !fullName || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (!["bug-report", "product-quality", "delivery-issue", "general-feedback", "other"].includes(purpose)) {
      return res.status(400).json({
        success: false,
        message: "Invalid purpose value"
      });
    }

    if (rating < 1 || rating > 6 || !Number.isInteger(rating)) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 6"
      });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    if (subject.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: "Subject must be at least 3 characters"
      });
    }

    if (message.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Message must be at least 10 characters"
      });
    }

    // Create feedback
    const feedback = await Feedback.create({
      purpose,
      rating,
      subject,
      fullName,
      email,
      message,
      screenshot: screenshot || null
    });

    // Send confirmation email
    try {
      const emailService = require('../services/emailService');
      await emailService.sendFeedbackConfirmation(feedback);
    } catch (emailError) {
      console.error('Feedback confirmation email failed:', emailError);
      // Don't fail feedback submission if email fails
    }

    res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      feedbackId: feedback._id
    });
  } catch (error) {
    console.error("Feedback submission error:", error);
    res.status(500).json({
      success: false,
      message: "Server error while submitting feedback"
    });
  }
});

// @route   GET /api/feedback/all
// @desc    Get all feedback (Admin only in production)
// @access  Public
router.get("/all", async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      count: feedbacks.length,
      feedbacks
    });
  } catch (error) {
    console.error("Get feedbacks error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// @route   GET /api/feedback/:id
// @desc    Get feedback by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found"
      });
    }

    res.json({
      success: true,
      feedback
    });
  } catch (error) {
    console.error("Get feedback error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// @route   PUT /api/feedback/:id/respond
// @desc    Admin responds to feedback
// @access  Admin (should be protected in production)
router.put("/:id/respond", async (req, res) => {
  try {
    const { adminResponse } = req.body;

    if (!adminResponse || adminResponse.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Response must be at least 10 characters"
      });
    }

    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: "Feedback not found"
      });
    }

    feedback.adminResponse = adminResponse.trim();
    feedback.responseDate = new Date();
    await feedback.save();

    // Send response email to user
    try {
      const emailService = require('../services/emailService');
      await emailService.sendFeedbackResponse(feedback);
    } catch (emailError) {
      console.error('Feedback response email failed:', emailError);
      // Don't fail the response if email fails
    }

    res.json({
      success: true,
      message: "Response sent successfully",
      feedback
    });
  } catch (error) {
    console.error("Respond to feedback error:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

module.exports = router;
