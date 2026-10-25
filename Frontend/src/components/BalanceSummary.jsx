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

function BalanceSummary({ balances = [], loading = false, error = "" }) {
  if (loading) {
    return <p className="muted">Loading balances...</p>;
  }

  if (error) {
    return <p className="form-error">{error}</p>;
  }

  return (
    <section className="dashboard-section balance-section">
      <div className="section-heading">
        <div>
          <h2>Room balances</h2>
          <p className="muted">
            See who should receive money and who owes money.
          </p>
        </div>
      </div>

      <div className="balance-grid">
        {balances.map((member) => (
          <article
            className="balance-card"
            key={String(member.userId)}
          >
            <div className="balance-member-heading">
              <strong>{member.name}</strong>
            </div>

            <div className="balance-net">
              <span>Net balance</span>
              <strong
                className={
                  member.balance > 0
                    ? "balance-positive"
                    : member.balance < 0
                      ? "balance-negative"
                      : "balance-zero"
                }
              >
                {member.balance > 0 ? "+" : ""}
                {formatCurrency(member.balance)}
              </strong>
            </div>

            <p className="balance-status">
              {member.balance > 0
                ? "Should receive money"
                : member.balance < 0
                  ? "Owes money"
                  : "Settled"}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default BalanceSummary;