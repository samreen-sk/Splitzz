const asyncHandler = require("../utils/asyncHandler");

const Room = require("../models/roomModel");
const User = require("../models/userModel");
const RoomMember = require("../models/roomMemberModel");
const Settlement = require("../models/settlementModel");


const createRoom = asyncHandler(async (req, res) => {
    const name =
        typeof req.body.name === "string"
            ? req.body.name.trim()
            : "";

    const description =
        typeof req.body.description === "string"
            ? req.body.description.trim()
            : "";

    if (!name) {
        res.status(400);
        throw new Error("Room name is required");
    }

    if (name.length > 60) {
        res.status(400);
        throw new Error("Room name cannot exceed 60 characters");
    }

    if (description.length > 250) {
        res.status(400);
        throw new Error("Description cannot exceed 250 characters");
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    const room = await Room.create({
        name,
        description,
        createdBy: user._id,
    });

    await RoomMember.create({
        roomId: room._id,
        userId: user._id,
        email: user.email,
        role: "OWNER",
        status: "JOINED",
        joinedAt: new Date(),
    });

    res.status(201).json({
        success: true,
        message: "Room created successfully",
        data: {
            room,
        },
    });
});

const getMyRooms = asyncHandler(async (req, res) => {

    const memberships = await RoomMember.find({
        userId: req.user.userId,
        status: "JOINED"
    }).select("roomId role");

    const roomIds = memberships.map(
        (member) => member.roomId
    );


    const rooms = await Room.find({
        _id: { $in: roomIds }
    }).sort({
        createdAt: -1
    });


    res.status(200).json({
        success: true,
        count: rooms.length,
        data: {
            rooms
        }
    });
});


const getRoom = asyncHandler(async (req, res) => {

    const { roomId } = req.params;

    const room = await Room.findById(roomId);

    if (!room) {
        res.status(404);
        throw new Error("Room not found");
    }

    const member = await RoomMember.findOne({
        roomId,
        userId: req.user.userId,
        status: "JOINED"
    });


    if (!member) {
        res.status(403);
        throw new Error("You are not a member of this room");
    }


    res.status(200).json({
        success: true,
        data: {
            room
        }
    });
});


const endRoom = asyncHandler(async (req, res) => {

    const { roomId } = req.params;

    const room = await Room.findById(roomId);

    if (!room) {
        res.status(404);
        throw new Error("Room not found");
    }

    if (
        room.createdBy.toString() !== req.user.userId
    ) {
        res.status(403);
        throw new Error("Only the room creator can end the room");
    }

    if (room.status === "COMPLETED") {
        res.status(400);
        throw new Error("Room is already completed");
    }

    const incompleteSettlement =
        await Settlement.findOne({
            roomId,
            status: {
                $ne: "COMPLETED"
            }
        });

    if (incompleteSettlement) {
        res.status(400);

        throw new Error("Complete all pending settlements before ending this room.");
    }

    room.status = "COMPLETED";
    room.endedAt = new Date();

    await room.save();

    res.status(200).json({

        success: true,

        message: "Room ended successfully",

        data: {
            room
        }
    });

});

const getRoomHistory = asyncHandler(async (req, res) => {

    const memberships = await RoomMember.find({
        userId: req.user.userId,
        status: "JOINED"
    }).select("roomId");


    const roomIds = memberships.map(
        (member) => member.roomId
    );

    const rooms = await Room.find({
        _id: {
            $in: roomIds
        },
        status: "COMPLETED"
    })
        .populate(
            "createdBy",
            "name email"
        )
        .sort({
            endedAt: -1
        });


    res.status(200).json({

        success: true,

        count: rooms.length,

        data: {
            rooms
        }

    });
});

module.exports = {
    createRoom,
    getMyRooms,
    getRoom,
    endRoom,
    getRoomHistory
};