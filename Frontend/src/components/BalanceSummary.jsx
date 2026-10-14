import {
  calculateMemberBalances,
  calculateSuggestedPayments,
} from "../utils/balanceUtils";

function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function BalanceSummary({ roomUsers, roomExpenses, roomSettlements }) {
  const balances = calculateMemberBalances( roomUsers, roomExpenses, roomSettlements);
  const payments = calculateSuggestedPayments(balances);

  return (
    <section className="dashboard-section balance-section">
      <div className="section-heading">
        <div>
          <h2>Room balances</h2>
          <p className="muted">
            See who paid, each member's share, and who owes whom.
          </p>
        </div>
      </div>

      <div className="balance-grid">
        {balances.map((member) => (
          <article className="balance-card" key={member.userId}>
            <div className="balance-member-heading">
              <div className="balance-avatar">
                {member.name?.charAt(0)?.toUpperCase() || "?"}
              </div>
              <strong>{member.name}</strong>
            </div>

            <div className="balance-detail-row">
              <span>Total paid</span>
              <strong>{formatCurrency(member.totalPaid)}</strong>
            </div>

            <div className="balance-detail-row">
              <span>Expense share</span>
              <strong>{formatCurrency(member.totalShare)}</strong>
            </div>

            <div className="balance-net">
              <span>Net balance</span>
              <strong
                className={
                  member.netBalancePaise > 0
                    ? "balance-positive"
                    : member.netBalancePaise < 0
                      ? "balance-negative"
                      : "balance-zero"
                }
              >
                {member.netBalancePaise > 0 ? "+" : ""}
                {formatCurrency(member.netBalance)}
              </strong>
            </div>

            <p className="balance-status">
              {member.netBalancePaise > 0
                ? "Should receive money"
                : member.netBalancePaise < 0
                  ? "Owes money"
                  : "Settled"}
            </p>
          </article>
        ))}
      </div>

      <div className="suggested-payments">
        <h3>Who owes whom?</h3>

        {payments.length === 0 ? (
          <div className="empty-state">
            <h3>Everyone is settled!</h3>
            <p>No outstanding balances in this room.</p>
          </div>
        ) : (
          payments.map((payment, index) => (
            <div
              className="suggested-payment-row"
              key={`${payment.fromUserId}-${payment.toUserId}-${index}`}
            >
              <div className="payment-people">
                <strong>{payment.fromName}</strong>
                <span>pays</span>
                <strong>{payment.toName}</strong>
              </div>

              <strong className="payment-amount">
                {formatCurrency(payment.amount)}
              </strong>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default BalanceSummary;