const express = require("express");

const {
  registerUser,
  verifyRegistrationOTP,
  resendRegistrationOTP,
  loginUser,
  forgotPassword,
  resetPassword,
  googleLogin,
  setPassword,
  changePassword,
  getCurrentUser,
} = require("../controllers/userController");

const { getMyInvitations } = require("../controllers/roomMemberController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

// Registration and OTP
router.post("/register", registerUser);
router.post("/verify-otp", verifyRegistrationOTP);
router.post("/resend-otp", resendRegistrationOTP);

// Login
router.post("/login", loginUser);

// Password reset
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// Google OAuth
router.post("/google", googleLogin);


// Authenticated routes
router.get("/me", userMiddleware, getCurrentUser);
router.get("/invitations", userMiddleware, getMyInvitations);

// Password management
router.patch("/set-password", userMiddleware, setPassword);
router.patch("/change-password", userMiddleware, changePassword);

module.exports = router;