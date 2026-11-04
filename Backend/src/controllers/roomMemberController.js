const asyncHandler = require("../utils/asyncHandler");
const { sendRoomInvitationEmail } = require("../utils/emailUtils");

const User = require("../models/userModel");
const RoomMember = require("../models/roomMemberModel");
const Room = require("../models/roomModel");

const crypto = require("crypto");

const inviteMember = asyncHandler(async (req, res) => {
  const { roomId } = req.params;

  const email =
    typeof req.body.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400);
    throw new Error("Please provide a valid email address");
  }

  const room = await Room.findById(roomId);

  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  if (String(room.createdBy) !== String(req.user.userId)) {
    res.status(403);
    throw new Error("Only the room creator can invite members");
  }

  if (room.status !== "ACTIVE") {
    res.status(400);
    throw new Error("Cannot invite members to a completed room");
  }

  const existingMember = await RoomMember.findOne({
    roomId,
    email,
  });

  if (existingMember) {
    res.status(409);
    throw new Error("This email is already invited or is already a member");
  }

  const inviter = await User.findById(req.user.userId);

  if (!inviter) {
    res.status(404);
    throw new Error("Inviter account not found");
  }

  const invitedUser = await User.findOne({ email });

  const invitationToken = crypto.randomBytes(32).toString("hex");

  const member = await RoomMember.create({
    roomId,
    userId: invitedUser ? invitedUser._id : null,
    email,
    role: "MEMBER",
    status: "PENDING",
    invitationToken,
  });

  const frontendUrl = process.env.FRONTEND_URL;

  if (!frontendUrl) {
    await RoomMember.deleteOne({ _id: member._id });

    res.status(500);
    throw new Error("FRONTEND_URL is not configured");
  }

  const inviteLink = `${frontendUrl.replace(/\/$/, "")}/invitations`;

  try {
    await sendRoomInvitationEmail({
      email,
      inviterName: inviter.name,
      roomName: room.name,
      inviteLink,
    });
  } catch (error) {
    console.error("Room invitation email error:", error);

    // Remove the invitation if the email could not be sent.
    await RoomMember.deleteOne({ _id: member._id });

    res.status(500);
    throw new Error("Invitation email could not be sent. Please try again.");
  }

  res.status(201).json({
    success: true,
    message: `Invitation email sent successfully to ${email}`,
    data: {
      invitation: {
        id: member._id,
        email: member.email,
        status: member.status,
      },
    },
  });
});

const acceptInvitation = asyncHandler(async (req, res) => {

    const { roomId } = req.params;

    const member = await RoomMember.findOne({
        roomId,
        userId: req.user.userId,
        status: "PENDING"
    });

    if (!member) {
        res.status(404);
        throw new Error("Pending invitation not found");
    }

    member.status = "JOINED";

    member.joinedAt = new Date();

    member.invitationToken = null;

    await member.save();

    res.status(200).json({
        success: true,
        message: "Invitation accepted successfully",
        data: {
            member
        }
    });
});

const getMyInvitations = asyncHandler(async (req, res) => {

    const invitations = await RoomMember.find({
        userId: req.user.userId,
        status: "PENDING"
    })
        .populate(
            "roomId",
            "name createdBy status"
        )
        .sort({
            createdAt: -1
        });


    res.status(200).json({
        success: true,
        count: invitations.length,
        data: {
            invitations
        }
    });
});


const getRoomMembers = asyncHandler(async (req, res) => {

    const { roomId } = req.params;


    const room = await Room.findById(roomId);

    if (!room) {
        res.status(404);
        throw new Error("Room not found");
    }


    const currentMember = await RoomMember.findOne({
        roomId,
        userId: req.user.userId,
        status: "JOINED"
    });

    if (!currentMember) {
        res.status(403);
        throw new Error(
            "You are not a member of this room"
        );
    }

    const members = await RoomMember.find({
        roomId,
        status: "JOINED"
    })
        .populate(
            "userId",
            "name email"
        )
        .sort({
            joinedAt: 1
        });


    res.status(200).json({
        success: true,
        count: members.length,
        data: {
            members
        }
    });
});


const getRoomInvitations = asyncHandler(async (req, res) => {
  const { roomId } = req.params;

  const room = await Room.findById(roomId);

  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  // Only the room creator can view invitations sent for this room.
  if (String(room.createdBy) !== String(req.user.userId)) {
    res.status(403);
    throw new Error("Only the room owner can view room invitations");
  }

  const invitations = await RoomMember.find({
    roomId,
    role: "MEMBER",
  }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: invitations.length,
    data: { invitations },
  });
});


module.exports = {
    inviteMember,
    acceptInvitation,
    getMyInvitations,
    getRoomMembers,
    getRoomInvitations
};