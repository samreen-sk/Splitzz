const asyncHandler = require("../utils/asyncHandler");
const Settlement = require("../models/settlementModel");
const Room = require("../models/roomModel");
const RoomMember = require("../models/roomMemberModel");
const Expense = require("../models/expenseModel");

const getRoomBalances = asyncHandler(async (req, res) => {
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

            const payer =
                balances.get(payerId);

            payer.balance += expense.amount;

        }


        for (const split of expense.splits) {

            const userId =
                split.userId.toString();

            if (balances.has(userId)) {

                const member =
                    balances.get(userId);

                member.balance -= split.amount;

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
    const amount = settlement.amount;

    // The debtor has paid, so reduce the amount they owe.
    if (balances.has(payerId)) {
        balances.get(payerId).balance += amount;
    }

    // The receiver has received the money, so reduce the amount owed to them.
    if (balances.has(receiverId)) {
        balances.get(receiverId).balance -= amount;
    }
}



    const result = Array.from(
        balances.values()
    ).map(member => ({

        ...member,

        balance: Number(
            member.balance.toFixed(2)
        )

    }));

    res.status(200).json({

        success: true,

        data: {
            balances: result
        }

    });

});


module.exports = {
    getRoomBalances
};