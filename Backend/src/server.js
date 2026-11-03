require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const transporter = require("./config/mailConfig");

const PORT = process.env.PORT || 5000;

// Verify Gmail SMTP connection
transporter.verify()
    .then(() => {
        console.log("GMAIL SMTP CONNECTION SUCCESSFUL");
    })
    .catch((error) => {
        console.error("GMAIL SMTP CONNECTION FAILED:", {
            message: error.message,
            code: error.code,
            response: error.response,
        });
    });

connectDB();

app.listen(PORT, () => {
    console.log(`Splitzy server running on port ${PORT}`);
});
