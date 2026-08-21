const express = require("express");

const {registerUser,loginUser,getCurrentUser} = require("../controllers/userController");

const {getMyInvitations} = require("../controllers/roomMemberController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

router.post("/register",registerUser);

router.post("/login",loginUser);

router.get("/me",userMiddleware,getCurrentUser);

router.get("/invitations",userMiddleware,getMyInvitations);

module.exports = router;