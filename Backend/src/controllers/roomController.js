const asyncHandler = require("../utils/asyncHandler");

const Room = require("../models/roomModel");

const createRoom = asyncHandler(async (req, res) => {

    const { name } = req.body;

    if (!name) {
        res.status(400);
        throw new Error("Room name is required");
    }

    const room = await Room.create({
        name,
        createdBy: req.user.userId
    });

    res.status(201).json({
        success: true,
        message: "Room created successfully",
        data: {
            room
        }
    });
});

const getMyRooms = asyncHandler(async (req, res) => {

    const rooms = await Room.find({
        createdBy: req.user.userId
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

    if (room.createdBy.toString() !== req.user.userId) {
        res.status(403);
        throw new Error("Only the room creator can end the room");
    }

    if (room.status === "COMPLETED") {
        res.status(400);
        throw new Error("Room is already completed");
    }

    room.status = "COMPLETED";

    await room.save();

    res.status(200).json({
        success: true,
        message: "Room ended successfully",
        data: {
            room
        }
    });
});


module.exports = {
    createRoom,
    getMyRooms,
    getRoom,
    endRoom
};