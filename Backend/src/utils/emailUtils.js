const transporter = require("../config/mailConfig");

async function sendOTPEmail(email, otp) {
  await transporter.sendMail({
    from: `"Splitzy" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Verify your Splitzy account",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
        <h2>Welcome to Splitzy!</h2>
        <p>Use this OTP to verify your email address:</p>
        <h1 style="letter-spacing:8px">${otp}</h1>
        <p>This OTP expires in 5 minutes.</p>
        <p>If you did not request this, please ignore this email.</p>
      </div>
    `,
  });
}

async function sendPasswordResetEmail(email, resetLink) {
  await transporter.sendMail({
    from: `"Splitzy" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "Reset your Splitzy password",
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
        <h2>Password reset request</h2>
        <p>Click the link below to reset your Splitzy password:</p>
        <a href="${resetLink}"
           style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:6px">
          Reset Password
        </a>
        <p>This link expires in 15 minutes and can only be used once.</p>
        <p>If you did not request this, ignore this email.</p>
      </div>
    `,
  });
}

async function sendRoomInvitationEmail({
  email,
  inviterName,
  roomName,
  inviteLink,
}) {
  await transporter.sendMail({
    from: `"Splitzy" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `${inviterName} invited you to join ${roomName} on Splitzy`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px;">
        <h2>You've been invited to Splitzy!</h2>

        <p>Hello,</p>

        <p>
          <strong>${inviterName}</strong> has invited you to join
          <strong>${roomName}</strong>.
        </p>

        <p>Join the room to start sharing expenses and tracking balances.</p>

        <a href="${inviteLink}"
           style="display:inline-block;padding:12px 20px;background:#246b50;color:white;text-decoration:none;border-radius:6px;">
          View Invitation
        </a>

        <p>If you don't have a Splitzy account, register using this invited email address first.</p>

        <p>Thanks,<br/>Team Splitzy</p>
      </div>
    `,
  });
}

module.exports = {
  sendOTPEmail,
  sendPasswordResetEmail,
  sendRoomInvitationEmail,
};