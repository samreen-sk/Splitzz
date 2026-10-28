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

        expenseDate: {
        type: Date,
        required: true,
        default: Date.now
    },

        amount: {
            type: Number,
            required: true,
            min: 0.01
        },

        paidBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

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

        splits: {
            type: [splitSchema],
            required: true
        },

        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        expenseDate: {
                type: Date,
                required: true,
                default: Date.now
            },
    },
    {
        timestamps: true
    }
);


module.exports = mongoose.model(
    "Expense",
    expenseSchema
);