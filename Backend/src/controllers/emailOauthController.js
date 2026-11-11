
const crypto = require("crypto");
const { google } = require("googleapis");
const oauth2Client = require("../config/mailConfig");

const SENDER_EMAIL = process.env.EMAIL_FROM;
const oauthStates = new Set();

// Step 1: Redirect to Google authorization
const authorizeGmail = (req, res) => {
    const state = crypto.randomBytes(32).toString("hex");

    oauthStates.add(state);

    const authUrl = oauth2Client.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: [
            "openid",
            "email",
            "https://www.googleapis.com/auth/gmail.send"
        ],
        state
    });

    return res.redirect(authUrl);
};

// Step 2: Handle Google's callback
const gmailOAuthCallback = async (req, res) => {
    try {
        const { code, state, error } = req.query;

        if (error) {
            return res.status(400).send("Google authorization was denied.");
        }

        if (!state || !oauthStates.has(state)) {
            return res.status(400).send("Invalid OAuth state.");
        }

        oauthStates.delete(state);

        if (!code) {
            return res.status(400).send("Authorization code missing.");
        }

        // Exchange authorization code for tokens
        const { tokens } = await oauth2Client.getToken(code);

        oauth2Client.setCredentials(tokens);

        // Verify the authorized Google account
        const oauth2 = google.oauth2({
            version: "v2",
            auth: oauth2Client
        });

        const { data: userInfo } = await oauth2.userinfo.get();

        if (
            userInfo.email?.toLowerCase() !==
            SENDER_EMAIL?.toLowerCase()
        ) {
            return res.status(403).send(
                `Please authorize using ${SENDER_EMAIL}.`
            );
        }

        if (!tokens.refresh_token) {
            return res.status(400).send(
                "No refresh token received. Revoke previous Splitzy access and authorize again."
            );
        }

        //Local development only
        console.log("\n========== GMAIL REFRESH TOKEN ==========");
        console.log(tokens.refresh_token);
        console.log("=========================================\n");

        return res.send(`
            <h2>Splitzy Gmail authorization successful!</h2>
            <p>Authorized account: ${SENDER_EMAIL}</p>
            <p>Copy the refresh token from your backend terminal
            into your local .env file.</p>
        `);

    } catch (error) {
        console.error("Gmail OAuth error:", error.message);

        return res.status(500).send(
            "Gmail authorization failed. Check backend terminal."
        );
    }
};

module.exports = {
    authorizeGmail,
    gmailOAuthCallback
};
