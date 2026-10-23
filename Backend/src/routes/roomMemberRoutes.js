const express = require("express");

const {inviteMember,acceptInvitation,getMyInvitations, getRoomMembers,getRoomInvitations} = require("../controllers/roomMemberController");

const userMiddleware = require("../middleware/userMiddleware");

const router = express.Router();

router.get("/invitations", userMiddleware, getMyInvitations);

router.post("/:roomId/members",userMiddleware,inviteMember);

router.patch("/:roomId/members/accept",userMiddleware,acceptInvitation);

router.get("/:roomId/members",userMiddleware,getRoomMembers);

router.get("/:roomId/invitations", userMiddleware, getRoomInvitations);

module.exports = router;