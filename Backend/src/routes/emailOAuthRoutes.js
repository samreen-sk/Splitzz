const express = require("express");

const {
    authorizeGmail,
    gmailOAuthCallback
} = require("../controllers/emailOauthController");

const router = express.Router();

router.get("/oauth/authorize", authorizeGmail);
router.get("/oauth/callback", gmailOAuthCallback);

module.exports = router;