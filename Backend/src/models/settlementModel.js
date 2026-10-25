const mongoose = require("mongoose");

const settlementSchema = new mongoose.Schema(
    {
        roomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        from: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        to: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        status: {
            type: String,
            enum: [
                "PENDING",
                "AWAITING_CONFIRMATION",
                "COMPLETED",
                "REJECTED"
            ],
            default: "PENDING"
        },

        paidAt: {
            type: Date,
            default: null
        },

        confirmedAt: {
            type: Date,
            default: null
        },

        
        rejectedAt: {
            type: Date,
            default: null
        }

    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Settlement",settlementSchema);