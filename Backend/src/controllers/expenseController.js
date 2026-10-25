const asyncHandler = require("../utils/asyncHandler");

const Room = require("../models/roomModel");
const RoomMember = require("../models/roomMemberModel");
const Expense = require("../models/expenseModel");

const addExpense = asyncHandler(async (req, res) => {

    const { roomId } = req.params;

    const {
        expenseName,
        amount,
        expenseDate,
        participants,
        splitType,
        splits,
        expenseDate
    } = req.body;


    if (!expenseName || !expenseName.trim()) {
        res.status(400);
        throw new Error("Expense name is required");
    }

    const parsedExpenseDate = expenseDate
        ? new Date(expenseDate)
        : new Date();

    if (Number.isNaN(parsedExpenseDate.getTime())) {
        res.status(400);
        throw new Error("A valid expense date is required");
    }

    if (parsedExpenseDate > new Date()) {
        res.status(400);
        throw new Error("Expense date cannot be in the future");
    }

    if (amount === undefined || amount === null) {
        res.status(400);
        throw new Error("Expense amount is required");
    }

    const expenseAmount = Number(amount);

    if (isNaN(expenseAmount) || expenseAmount <= 0) {
        res.status(400);
        throw new Error(
            "Expense amount must be greater than 0"
        );
    }

    const parsedExpenseDate = expenseDate
    ? new Date(expenseDate)
    : new Date();

    if (Number.isNaN(parsedExpenseDate.getTime())) {
        res.status(400);
        throw new Error("A valid expense date is required");
    }

    if (parsedExpenseDate > new Date()) {
        res.status(400);
        throw new Error("Expense date cannot be in the future");
    }


    if (!Array.isArray(participants) ||participants.length === 0) {
        res.status(400);
        throw new Error(
            "At least one participant is required"
        );
    }

    if (!["EQUAL", "CUSTOM"].includes(splitType)) {
        res.status(400);
        throw new Error(
            "Split type must be EQUAL or CUSTOM"
        );
    }

    const room = await Room.findById(roomId);

    if (!room) {
        res.status(404);
        throw new Error("Room not found");
    }


    if (room.status === "COMPLETED") {
        res.status(400);
        throw new Error(
            "Cannot add expense to a completed room"
        );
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

    const paidBy = req.user.userId; 

    const uniqueParticipants = [...new Set(participants.map(id => id.toString()))];


    if (uniqueParticipants.length !== participants.length) {
        res.status(400);
        throw new Error(
            "Duplicate participants are not allowed"
        );
    }

   const payer = await RoomMember.findOne({
        roomId,
        userId: paidBy,
        status: "JOINED"
    });

    if (!payer) {
        res.status(400);
        throw new Error(
            "The person who paid must be a joined member of the room"
        );
    }

    const participantMembers =
        await RoomMember.find({
            roomId,
            userId: {
                $in: uniqueParticipants
            },
            status: "JOINED"
        });

    if (participantMembers.length !==uniqueParticipants.length) {
        res.status(400);
        throw new Error(
            "All participants must be joined members of the room"
        );
    }

    let finalSplits = [];

    if (splitType === "EQUAL") {

        const baseShare =
            Math.floor(
                (expenseAmount /
                    uniqueParticipants.length) *
                    100
            ) / 100;

        finalSplits = uniqueParticipants.map(
            userId => ({
                userId,
                amount: baseShare
            })
        );

        const currentTotal =
            finalSplits.reduce(
                (sum, split) =>sum + split.amount,0
            );

        const difference = Number(
            (
                expenseAmount -
                currentTotal
            ).toFixed(2)
        );

        if (difference !== 0) {

            const lastSplit =
                finalSplits[
                    finalSplits.length - 1
                ];

            lastSplit.amount = Number(
                (
                    lastSplit.amount +
                    difference
                ).toFixed(2)
            );
        }
    }

    if (splitType === "CUSTOM") {

        if (!Array.isArray(splits) ||splits.length === 0) {
            res.status(400);
            throw new Error(
                "Custom split amounts are required"
            );
        }

        if (splits.length !==uniqueParticipants.length) {
            res.status(400);
            throw new Error(
                "Every participant must have a split amount"
            );
        }

        const participantSet =
            new Set(uniqueParticipants);

        for (const split of splits) {

            if (
                !split.userId ||
                split.amount === undefined
            ) {
                res.status(400);
                throw new Error(
                    "Each split must contain userId and amount"
                );
            }

            if (
                !participantSet.has(
                    split.userId.toString()
                )
            ) {
                res.status(400);
                throw new Error(
                    "Split contains a user who is not a participant"
                );
            }

            const splitAmount =
                Number(split.amount);

            if (
                isNaN(splitAmount) ||
                splitAmount < 0
            ) {
                res.status(400);
                throw new Error(
                    "Split amount cannot be negative"
                );
            }
        }
        const splitUserIds =
            splits.map(
                split =>
                    split.userId.toString()
            );


        const uniqueSplitUserIds =
            new Set(splitUserIds);


        if (
            uniqueSplitUserIds.size !==
            splitUserIds.length
        ) {
            res.status(400);
            throw new Error(
                "Duplicate users in custom split"
            );
        }

        const customTotal =
            splits.reduce(
                (sum, split) =>
                    sum + Number(split.amount),
                0
            );


        if (
            Number(customTotal.toFixed(2)) !==
            Number(expenseAmount.toFixed(2))
        ) {
            res.status(400);
            throw new Error(
                "Custom split amounts must equal the expense amount"
            );
        }


        finalSplits = splits.map(
            split => ({
                userId: split.userId,
                amount: Number(
                    Number(split.amount)
                        .toFixed(2)
                )
            })
        );
    }


    const expense = await Expense.create({

        roomId,

        expenseName:
            expenseName.trim(),

        expenseDate: parsedExpenseDate,

        amount:
            expenseAmount,

        expenseDate: parsedExpenseDate,

        paidBy,

        participants:
            uniqueParticipants,

        splitType,

        splits:
            finalSplits,

        createdBy:
            req.user.userId
    });


    res.status(201).json({
        success: true,

        message:
            "Expense added successfully",

        data: {
            expense
        }
    });
});


const getRoomExpenses = asyncHandler(async (req, res) => {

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
        throw new Error(
            "You are not a member of this room"
        );
    }

    const expenses =
        await Expense.find({ roomId })
            .populate(
                "paidBy",
                "name email"
            )
            .populate(
                "createdBy",
                "name email"
            )
            .populate(
                "participants",
                "name email"
            )
            .populate(
                "splits.userId",
                "name email"
            )
            .sort({ expenseDate: -1, createdAt: -1 });

    res.status(200).json({
        success: true,

        count:
            expenses.length,

        data: {
            expenses
        }
    });
});


module.exports = {
    addExpense,
    getRoomExpenses
};