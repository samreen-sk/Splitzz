const { google } = require("googleapis");

const oauth2Client = new google.auth.OAuth2(
    process.env.GMAIL_API_CLIENT_ID,
    process.env.GMAIL_API_CLIENT_SECRET,
    process.env.GMAIL_API_REDIRECT_URI
);

module.exports = oauth2Client;