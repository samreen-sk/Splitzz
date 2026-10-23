const express = require("express");

const {inviteMember,acceptInvitation,getMyInvitations, getRoomMembers} = require("../controllers/roomMemberController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

router.post("/:roomId/members",userMiddleware,inviteMember);

router.patch("/:roomId/members/accept",userMiddleware,acceptInvitation);

router.get("/:roomId/members",userMiddleware,getRoomMembers);

router.get("/invitations", userMiddleware, getMyInvitations);

module.exports = router;