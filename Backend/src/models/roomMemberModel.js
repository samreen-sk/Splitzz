const mongoose = require("mongoose");

const roomMemberSchema = new mongoose.Schema(
    {
        roomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true
        },

        role: {
            type: String,
            enum: ["OWNER", "MEMBER"],
            required: true
        },

        status: {
            type: String,
            enum: ["PENDING", "JOINED"],
            default: "PENDING"
        },

        invitationToken: {
            type: String,
            default: null
        },

        joinedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

roomMemberSchema.index(
    { roomId: 1, email: 1 },
    { unique: true }
);

module.exports = mongoose.model(
    "RoomMember",
    roomMemberSchema
);