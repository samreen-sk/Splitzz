const crypto = require("crypto");

const asyncHandler = require("../utils/asyncHandler");

const User = require("../models/userModel");
const EmailVerification = require("../models/emailVerificationModel");

const { generateToken } = require("../utils/jwtUtils");
const { hashPassword, comparePassword } = require("../utils/passwordUtils");

const RoomMember = require("../models/roomMemberModel");

const { sendOTPEmail, sendPasswordResetEmail } = require("../utils/emailUtils");

const { OAuth2Client } = require("google-auth-library");

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


// Helper: password validation
function isValidPassword(password) {
  return typeof password === "string" && password.length >= 8;
}


// Helper: generate OTP
function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}


// Helper: hash token or OTP
function hashValue(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}


// Helper: send successful authentication response
function sendAuthResponse(res, user, statusCode, message) {
  const token = generateToken(user._id.toString());

  return res.status(statusCode).json({
    success: true,
    message,
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        authProvider: user.authProvider,
      },
      token,
    },
  });
}


// 1. REGISTER — SEND OTP
const registerUser = asyncHandler(async (req, res) => {
  const name =
    typeof req.body.name === "string" ? req.body.name.trim() : "";

  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  const { password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error("Name, email and password are required");
  }

  if (!isValidEmail(email)) {
    res.status(400);
    throw new Error("Please enter a valid email address");
  }

  if (!isValidPassword(password)) {
    res.status(400);
    throw new Error("Password must contain at least 8 characters");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    res.status(409);
    throw new Error("This email is already registered");
  }

  let pendingUser = await EmailVerification.findOne({ email });

  // Prevent frequent OTP resends
  if (
    pendingUser &&
    Date.now() - pendingUser.updatedAt.getTime() < 5 * 60 * 1000
  ) {
    res.status(429);
    throw new Error("Please wait 5 minutes before requesting another OTP");
  }

  const otp = generateOTP();
  const otpHash = hashValue(otp);
  const hashedPassword = await hashPassword(password);

  if (pendingUser) {
    pendingUser.name = name;
    pendingUser.password = hashedPassword;
    pendingUser.otpHash = otpHash;
    pendingUser.attempts = 0;
    pendingUser.expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    pendingUser.cleanupAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await pendingUser.save();
  } else {
    await EmailVerification.create({
      name,
      email,
      password: hashedPassword,
      otpHash,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
      cleanupAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
  }

  try {
    await sendOTPEmail(email, otp);
  } catch (error) {
    console.error("OTP email error:", error);

    res.status(500);
    throw new Error("Unable to send verification email. Please try again.");
  }

  res.status(200).json({
    success: true,
    message: "OTP sent successfully. Please verify your email.",
    data: {
      email,
      expiresIn: 300,
    },
  });
});


// 2. VERIFY OTP — CREATE USER
const verifyRegistrationOTP = asyncHandler(async (req, res) => {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  const otp = String(req.body.otp || "").trim();

  if (!email || !/^\d{6}$/.test(otp)) {
    res.status(400);
    throw new Error("Valid email and 6-digit OTP are required");
  }

  const pendingUser = await EmailVerification.findOne({ email });

  if (!pendingUser) {
    res.status(400);
    throw new Error("OTP expired or registration request not found");
  }

  if (pendingUser.expiresAt.getTime() <= Date.now()) {
    res.status(400);
    throw new Error("OTP has expired. Please register again.");
  }

  if (pendingUser.attempts >= 5) {
    await EmailVerification.deleteOne({ _id: pendingUser._id });

    res.status(429);
    throw new Error("Too many incorrect attempts. Please register again.");
  }

  const submittedHash = hashValue(otp);

  if (submittedHash !== pendingUser.otpHash) {
    pendingUser.attempts += 1;
    await pendingUser.save();

    res.status(400);
    throw new Error("Invalid OTP");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    await EmailVerification.deleteOne({ _id: pendingUser._id });

    res.status(409);
    throw new Error("This email is already registered");
  }

  const user = await User.create({
    name: pendingUser.name,
    email: pendingUser.email,
    password: pendingUser.password,
    emailVerified: true,
    authProvider: "LOCAL",
  });

  await EmailVerification.deleteOne({ _id: pendingUser._id });

  // Attach room invitations received before registration
  await RoomMember.updateMany(
    {
      email: user.email,
      userId: null,
      status: "PENDING",
    },
    {
      $set: { userId: user._id },
    }
  );

  sendAuthResponse(res, user, 201, "Email verified and registration successful");
});


// 3. RESEND REGISTRATION OTP
const resendRegistrationOTP = asyncHandler(async (req, res) => {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  if (!isValidEmail(email)) {
    res.status(400);
    throw new Error("Please provide a valid email address");
  }

  const pendingUser = await EmailVerification.findOne({ email });

  if (!pendingUser) {
    res.status(404);
    throw new Error("Registration request not found. Please register again.");
  }

  if (Date.now() - pendingUser.updatedAt.getTime() < 60000) {
    res.status(429);
    throw new Error("Please wait 60 seconds before requesting another OTP");
  }

  const otp = generateOTP();

  pendingUser.otpHash = hashValue(otp);
  pendingUser.attempts = 0;
  pendingUser.expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await pendingUser.save();

  try {
    await sendOTPEmail(email, otp);
  } catch (error) {
    console.error("OTP resend error:", error);

    res.status(500);
    throw new Error("Unable to resend OTP. Please try again.");
  }

  res.status(200).json({
    success: true,
    message: "A new OTP has been sent",
  });
});


// 4. LOGIN
const loginUser = asyncHandler(async (req, res) => {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  const { password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error("Email and password are required");
  }

  const user = await User.findOne({ email }).select("+password");

  if (!user || !user.password) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  const isPasswordCorrect = await comparePassword(password, user.password);

  if (!isPasswordCorrect) {
    res.status(401);
    throw new Error("Invalid email or password");
  }

  if (user.emailVerified === false) {
    res.status(403);
    throw new Error("Please verify your email before logging in");
  }

  sendAuthResponse(res, user, 200, "Login successful");
});


// 5. FORGOT PASSWORD — SEND RESET LINK
const forgotPassword = asyncHandler(async (req, res) => {
  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  if (!isValidEmail(email)) {
    res.status(400);
    throw new Error("Please provide a valid email address");
  }

  // Same response for existing and non-existing accounts.
  const genericResponse = {
    success: true,
    message: "If an account exists with this email, a reset link will be sent.",
    retryAfter: 30,
  };

  const user = await User.findOne({ email }).select(
    "+passwordResetTokenHash +passwordResetExpires +passwordResetRequestedAt"
  );

  // Do not reveal whether an email is registered.
  if (!user) {
    return res.status(200).json(genericResponse);
  }

  // 30-second cooldown
  if (
    user.passwordResetRequestedAt &&
    Date.now() - user.passwordResetRequestedAt.getTime() < 30000
  ) {
    const remainingSeconds = Math.ceil(
      (30000 -
        (Date.now() - user.passwordResetRequestedAt.getTime())) /
        1000
    );

    return res.status(429).json({
      success: false,
      message: `Please wait ${remainingSeconds} seconds before requesting another reset link.`,
      retryAfter: remainingSeconds,
    });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");

  user.passwordResetTokenHash = hashValue(resetToken);
  user.passwordResetExpires = new Date(Date.now() + 5 * 60 * 1000);

  const resetLink =
    `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  try {
    await sendPasswordResetEmail(email, resetLink);

    // Start cooldown only after email sending succeeds.
    user.passwordResetRequestedAt = new Date();

    await user.save();
  } catch (error) {
    user.passwordResetTokenHash = null;
    user.passwordResetExpires = null;

    await user.save();

    console.error("PASSWORD RESET EMAIL FAILED:", {
      message: error.message,
      code: error.code,
      response: error.response,
    });

    res.status(500);
    throw new Error("Unable to send reset email. Please try again.");
  }

  return res.status(200).json(genericResponse);
});


// 6. RESET PASSWORD
const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!token || !isValidPassword(password)) {
    res.status(400);
    throw new Error("A valid reset token and password of at least 8 characters are required");
  }

  const tokenHash = hashValue(token);

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpires: { $gt: new Date() },
  }).select("+passwordResetTokenHash +passwordResetExpires");

  if (!user) {
    res.status(400);
    throw new Error("Password reset link is invalid or has expired");
  }

user.password = await hashPassword(password);

// Google-only account becomes a BOTH account.
if (user.authProvider === "GOOGLE") {
  user.authProvider = "BOTH";
}

user.passwordResetTokenHash = null;
user.passwordResetExpires = null;
user.passwordResetRequestedAt = null;

await user.save();

  res.status(200).json({
    success: true,
    message: "Password reset successful. Please log in.",
  });
});

// GOOGLE LOGIN / REGISTRATION
const googleLogin = asyncHandler(async (req, res) => {
  const { credential, mode } = req.body;

  if (!credential) {
    res.status(400);
    throw new Error("Google credential is required");
  }

  if (!["login", "register"].includes(mode)) {
    res.status(400);
    throw new Error("Invalid Google authentication mode");
  }

  let ticket;

  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
  } catch (error) {
    res.status(401);
    throw new Error("Invalid Google authentication");
  }

  const payload = ticket.getPayload();

  if (!payload || !payload.email || payload.email_verified !== true) {
    res.status(403);
    throw new Error("Google email is not verified");
  }

  const googleId = payload.sub;
  const email = payload.email.toLowerCase();
  const name = payload.name || email.split("@")[0];

  let user = await User.findOne({
    $or: [{ googleId }, { email }],
  }).select("+password");

  // GOOGLE LOGIN: Existing account only
  if (mode === "login") {
    if (!user) {
      res.status(404);
      throw new Error("No Splitz account found. Please create an account first.");
    }

    if (user.emailVerified === false) {
      res.status(403);
      throw new Error("Please verify your email first.");
    }

    if (user.googleId && user.googleId !== googleId) {
      res.status(409);
      throw new Error("This email is linked to another Google account.");
    }

    // Link Google to an existing verified email/password account
    if (!user.googleId) {
      user.googleId = googleId;
      user.authProvider = user.password ? "BOTH" : "GOOGLE";
      await user.save();
    }

    return sendAuthResponse(res, user, 200, "Google login successful");
  }

  // GOOGLE REGISTRATION: New account only
  if (mode === "register") {
    if (user) {
      res.status(409);
      throw new Error("An account already exists. Please login instead.");
    }

    user = await User.create({
      name,
      email,
      googleId,
      password: null,
      emailVerified: true,
      authProvider: "GOOGLE",
    });

    // Attach invitations received before registration
    await RoomMember.updateMany(
      {
        email,
        userId: null,
        status: "PENDING",
      },
      {
        $set: { userId: user._id },
      }
    );

    return sendAuthResponse(res, user, 201, "Google registration successful");
  }
});


// SET PASSWORD FOR GOOGLE-ONLY ACCOUNT
const setPassword = asyncHandler(async (req, res) => {
  const { password, confirmPassword } = req.body;

  if (!password || password.length < 8) {
    res.status(400);
    throw new Error("Password must contain at least 8 characters");
  }

  if (password !== confirmPassword) {
    res.status(400);
    throw new Error("Passwords do not match");
  }

  const user = await User.findById(req.user.userId).select("+password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (user.password) {
    res.status(409);
    throw new Error("You already have a Splitz password. Use Change Password instead.");
  }

  user.password = await hashPassword(password);
  user.authProvider = "BOTH";

  await user.save();

  res.status(200).json({
    success: true,
    message: "Splitz password created successfully. You can now login with Google or email and password.",
  });
});


// CHANGE EXISTING SPLITZY PASSWORD
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!currentPassword || !newPassword || !confirmPassword) {
    res.status(400);
    throw new Error("All password fields are required");
  }

  if (newPassword.length < 8) {
    res.status(400);
    throw new Error("New password must contain at least 8 characters");
  }

  if (newPassword !== confirmPassword) {
    res.status(400);
    throw new Error("New passwords do not match");
  }

  const user = await User.findById(req.user.userId).select("+password");

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  if (!user.password) {
    res.status(400);
    throw new Error("You do not have a Splitz password. Use Set Password instead.");
  }

  const isCorrect = await comparePassword(
    currentPassword,
    user.password
  );

  if (!isCorrect) {
    res.status(401);
    throw new Error("Current password is incorrect");
  }

  user.password = await hashPassword(newPassword);
  user.authProvider = user.googleId ? "BOTH" : "LOCAL";

  await user.save();

  res.status(200).json({
    success: true,
    message: "Password changed successfully",
  });
});

// 8. GET CURRENT USER
const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId).select(
    "-password -passwordResetTokenHash -passwordResetExpires"
  );

  if (!user) {
    res.status(404);
    throw new Error("User not found");
  }

  res.status(200).json({
    success: true,
    data: { user },
  });
});


module.exports = {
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
};