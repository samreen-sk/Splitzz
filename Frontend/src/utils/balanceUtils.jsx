function toPaise(amount) {
  return Math.round((Number(amount) || 0) * 100);
}

function fromPaise(amount) {
  return amount / 100;
}

export function calculateMemberBalances(roomUsers, roomExpenses) {
  const balances = roomUsers.map((user) => ({
    userId: user.id,
    name: user.name,
    email: user.email,
    totalPaidPaise: 0,
    totalSharePaise: 0,
    netBalancePaise: 0,
  }));

  const balanceByUser = new Map(
    balances.map((balance) => [balance.userId, balance])
  );

  for (const expense of roomExpenses) {
    const payer = balanceByUser.get(expense.payerId);

    // Count the full expense against the person who paid.
    if (payer) {
      payer.totalPaidPaise += toPaise(expense.amount);
    }

    // Use the saved split amounts, including custom splits.
    for (const split of expense.splits || []) {
      const member = balanceByUser.get(split.userId);

      if (member) {
        member.totalSharePaise += toPaise(split.amount);
      }
    }
  }

  for (const balance of balances) {
    balance.netBalancePaise =
      balance.totalPaidPaise - balance.totalSharePaise;

    balance.totalPaid = fromPaise(balance.totalPaidPaise);
    balance.totalShare = fromPaise(balance.totalSharePaise);
    balance.netBalance = fromPaise(balance.netBalancePaise);
  }

  return balances;
}

export function calculateSuggestedPayments(balances) {
  const debtors = balances
    .filter((member) => member.netBalancePaise < 0)
    .map((member) => ({
      userId: member.userId,
      name: member.name,
      remainingPaise: -member.netBalancePaise,
    }));

  const creditors = balances
    .filter((member) => member.netBalancePaise > 0)
    .map((member) => ({
      userId: member.userId,
      name: member.name,
      remainingPaise: member.netBalancePaise,
    }));

  const suggestions = [];
  let debtorIndex = 0;
  let creditorIndex = 0;

  while (
    debtorIndex < debtors.length &&
    creditorIndex < creditors.length
  ) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];

    const amountPaise = Math.min(
      debtor.remainingPaise,
      creditor.remainingPaise
    );

    if (amountPaise > 0) {
      suggestions.push({
        fromUserId: debtor.userId,
        fromName: debtor.name,
        toUserId: creditor.userId,
        toName: creditor.name,
        amount: fromPaise(amountPaise),
      });
    }

    debtor.remainingPaise -= amountPaise;
    creditor.remainingPaise -= amountPaise;

    if (debtor.remainingPaise === 0) debtorIndex++;
    if (creditor.remainingPaise === 0) creditorIndex++;
  }

  return suggestions;
}