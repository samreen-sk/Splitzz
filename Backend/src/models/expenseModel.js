const mongoose = require("mongoose");

const splitSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0
        }
    },
    {
        _id: false
    }
);


const expenseSchema = new mongoose.Schema(
    {
        roomId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Room",
            required: true
        },

        expenseName: {
            type: String,
            required: true,
            trim: true
        },

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        // Person who actually paid the money
        paidBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // People whose share is included in this expense
        participants: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "User"
            }
        ],

        splitType: {
            type: String,
            enum: ["EQUAL", "CUSTOM"],
            required: true
        },

        // How much of the expense belongs to each participant
        splits: {
            type: [splitSchema],
            required: true
        },

        // Person who entered the expense
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
);


module.exports = mongoose.model(
    "Expense",
    expenseSchema
);