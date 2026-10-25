const asyncHandler = require("../utils/asyncHandler");

const Room = require("../models/roomModel");
const RoomMember = require("../models/roomMemberModel");
const Expense = require("../models/expenseModel");
const Settlement = require("../models/settlementModel");

const generateSettlements = asyncHandler(async (req, res) => {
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

    
const unresolvedSettlement = await Settlement.findOne({
    roomId,
    status: {
        $in: ["PENDING", "AWAITING_CONFIRMATION"]
    }
});

if (unresolvedSettlement) {
    res.status(409);
    throw new Error(
        "Resolve existing pending settlements before generating new ones"
    );
}

    const members = await RoomMember.find({
        roomId,
        status: "JOINED"
    }).populate(
        "userId",
        "name email"
    );

    const balances = new Map();


    for (const member of members) {

        balances.set(
            member.userId._id.toString(),
            {
                userId: member.userId._id,
                name: member.userId.name,
                email: member.userId.email,
                balance: 0
            }
        );

    }

    const expenses = await Expense.find({
        roomId
    });

    for (const expense of expenses) {

        const payerId =
            expense.paidBy.toString();

        if (balances.has(payerId)) {

            balances.get(payerId).balance +=
                expense.amount;

        }

        for (const split of expense.splits) {

            const userId =
                split.userId.toString();


            if (balances.has(userId)) {

                balances.get(userId).balance -=
                    split.amount;

            }

        }

    }

    const completedSettlements = await Settlement.find({
    roomId,
    status: "COMPLETED"
});

for (const settlement of completedSettlements) {
    const payerId = settlement.from.toString();
    const receiverId = settlement.to.toString();

    if (balances.has(payerId)) {
        balances.get(payerId).balance += settlement.amount;
    }

    if (balances.has(receiverId)) {
        balances.get(receiverId).balance -= settlement.amount;
    }
}

    const creditors = [];
    const debtors = [];


    for (const member of balances.values()) {

        const balance = Number(
            member.balance.toFixed(2)
        );

        if (balance > 0) {

            creditors.push({
                userId: member.userId,
                name: member.name,
                amount: balance
            });

        }

        else if (balance < 0) {

            debtors.push({
                userId: member.userId,
                name: member.name,
                amount: Math.abs(balance)
            });

        }

    }

    const settlements = [];

    let creditorIndex = 0;
    let debtorIndex = 0;


    while (
        creditorIndex < creditors.length &&
        debtorIndex < debtors.length
    ) {

        const creditor =
            creditors[creditorIndex];

        const debtor =
            debtors[debtorIndex];


        const amount = Number(
            Math.min(
                creditor.amount,
                debtor.amount
            ).toFixed(2)
        );


        settlements.push({
            roomId,

            from: debtor.userId,

            to: creditor.userId,

            amount,

            status: "PENDING",

            paidAt: null,

            confirmedAt: null
        });


        creditor.amount = Number(
            (
                creditor.amount - amount
            ).toFixed(2)
        );


        debtor.amount = Number(
            (
                debtor.amount - amount
            ).toFixed(2)
        );


        if (creditor.amount === 0) {
            creditorIndex++;
        }


        if (debtor.amount === 0) {
            debtorIndex++;
        }

    }


    let createdSettlements = [];

    if (settlements.length > 0) {

        createdSettlements =
            await Settlement.insertMany(
                settlements
            );

    }

    res.status(200).json({

        success: true,

        message:
            "Settlements generated successfully",

        count:
            createdSettlements.length,

        data: {
            settlements:
                createdSettlements
        }

    });

});


const getRoomSettlements = asyncHandler(
    async (req, res) => {

        const { roomId } = req.params;

        const room =
            await Room.findById(roomId);


        if (!room) {
            res.status(404);
            throw new Error(
                "Room not found"
            );
        }

        const member =
            await RoomMember.findOne({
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

        const settlements =
            await Settlement.find({
                roomId
            })
            .populate(
                "from",
                "name email"
            )
            .populate(
                "to",
                "name email"
            )
            .sort({
                createdAt: -1
            });


        res.status(200).json({

            success: true,

            count:
                settlements.length,

            data: {
                settlements
            }

        });

    }
);

const markAsPaid = asyncHandler(
    async (req, res) => {

        const { settlementId } =
            req.params;

        const settlement =
            await Settlement.findById(
                settlementId
            );


        if (!settlement) {
            res.status(404);
            throw new Error(
                "Settlement not found"
            );
        }

        if (
            settlement.from.toString() !==
            req.user.userId
        ) {

            res.status(403);

            throw new Error(
                "Only the person who owes the payment can mark it as paid"
            );

        }

        if (
            settlement.status !==
            "PENDING"
        ) {

            res.status(400);

            throw new Error(
                "Only pending settlements can be marked as paid"
            );

        }

        settlement.status =
            "AWAITING_CONFIRMATION";

        settlement.paidAt =
            new Date();


        await settlement.save();

        res.status(200).json({

            success: true,

            message:
                "Payment marked as paid. Waiting for receiver confirmation.",

            data: {
                settlement
            }

        });

    }
);


const confirmPayment = asyncHandler(
    async (req, res) => {

        const { settlementId } =
            req.params;

        const settlement =
            await Settlement.findById(
                settlementId
            );


        if (!settlement) {
            res.status(404);

            throw new Error(
                "Settlement not found"
            );
        }

        if (
            settlement.to.toString() !==
            req.user.userId
        ) {

            res.status(403);

            throw new Error(
                "Only the receiver can confirm the payment"
            );

        }

        if (
            settlement.status !==
            "AWAITING_CONFIRMATION"
        ) {

            res.status(400);

            throw new Error(
                "Payment is not awaiting confirmation"
            );

        }

        settlement.status =
            "COMPLETED";

        settlement.confirmedAt = new Date();


        await settlement.save();

        res.status(200).json({

            success: true,

            message:
                "Payment confirmed successfully",

            data: {
                settlement
            }

        });

    }
);

const rejectPayment = asyncHandler(
    async (req, res) => {

        const { settlementId } =
            req.params;

        const settlement =
            await Settlement.findById(
                settlementId
            );


        if (!settlement) {
            res.status(404);

            throw new Error(
                "Settlement not found"
            );
        }

        if (
            settlement.to.toString() !==
            req.user.userId
        ) {

            res.status(403);

            throw new Error(
                "Only the receiver can reject the payment"
            );

        }

        if (
            settlement.status !==
            "AWAITING_CONFIRMATION"
        ) {

            res.status(400);

            throw new Error(
                "Payment is not awaiting confirmation"
            );

        }

        settlement.status = "REJECTED";
        settlement.rejectedAt = new Date();

        await settlement.save();

        res.status(200).json({

            success: true,

            message:
                "Payment rejected. The outstanding balance remains.",

            data: {
                settlement
            }

        });

    }
);


module.exports = {generateSettlements,getRoomSettlements,markAsPaid,confirmPayment,rejectPayment};