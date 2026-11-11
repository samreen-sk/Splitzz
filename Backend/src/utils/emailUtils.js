
const { google } = require("googleapis");
const oauth2Client = require("../config/mailConfig");

oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN
});

const gmail = google.gmail({
    version: "v1",
    auth: oauth2Client
});

const FROM_EMAIL = process.env.EMAIL_FROM || "splitzz.app@gmail.com";

// Common Gmail API sending function
async function sendEmail({ to, subject, html }) {
    if (!process.env.GOOGLE_REFRESH_TOKEN) {
        throw new Error("GOOGLE_REFRESH_TOKEN is missing from environment variables");
    }

    if (!to || !subject || !html) {
        throw new Error("Recipient, subject and HTML content are required");
    }

    const message = [
        `From: Splitz <${FROM_EMAIL}>`,
        `To: ${to}`,
        `Subject: ${subject}`,
        "MIME-Version: 1.0",
        'Content-Type: text/html; charset="UTF-8"',
        "Content-Transfer-Encoding: base64",
        "",
        Buffer.from(html, "utf8").toString("base64")
    ].join("\r\n");

    const encodedMessage = Buffer
        .from(message, "utf8")
        .toString("base64url");

    const response = await gmail.users.messages.send({
        userId: "me",
        requestBody: {
            raw: encodedMessage
        }
    });

    console.log("Gmail API email sent:", response.data.id);

    return response.data;
}

// OTP verification email
async function sendOTPEmail(email, otp) {
    return sendEmail({
        to: email,
        subject: "Verify your Splitz account",
        html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
                <h2>Welcome to Splitz!</h2>
                <p>Use this OTP to verify your email address:</p>
                <h1 style="letter-spacing:8px">${otp}</h1>
                <p>This OTP expires in 5 minutes.</p>
                <p>If you did not request this, please ignore this email.</p>
            </div>
        `
    });
}

// Password reset email
async function sendPasswordResetEmail(email, resetLink) {
    return sendEmail({
        to: email,
        subject: "Reset your Splitz password",
        html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
                <h2>Password reset request</h2>
                <p>Click the link below to reset your Splitz password:</p>
                <a href="${resetLink}"
                   style="display:inline-block;padding:12px 20px;background:#2563eb;color:white;text-decoration:none;border-radius:6px">
                    Reset Password
                </a>
                <p>This link expires in 15 minutes and can only be used once.</p>
                <p>If you did not request this, ignore this email.</p>
            </div>
        `
    });
}

// Room invitation email
async function sendRoomInvitationEmail({
    email,
    inviterName,
    roomName,
    inviteLink
}) {
    return sendEmail({
        to: email,
        subject: `${inviterName} invited you to join ${roomName} on Splitz`,
        html: `
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px">
                <h2>You've been invited to Splitz!</h2>
                <p>Hello,</p>
                <p>
                    <strong>${inviterName}</strong> has invited you to join
                    <strong>${roomName}</strong>.
                </p>
                <p>Join the room to start sharing expenses and tracking balances.</p>
                <a href="${inviteLink}"
                   style="display:inline-block;padding:12px 20px;background:#246b50;color:white;text-decoration:none;border-radius:6px">
                    View Invitation
                </a>
                <p>If you don't have a Splitz account, register using this invited email address first.</p>
                <p>Thanks,<br/>Team Splitz</p>
            </div>
        `
    });
}

module.exports = {
    sendOTPEmail,
    sendPasswordResetEmail,
    sendRoomInvitationEmail
};
