import { useState } from "react";

function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function ExpenseCard({ expense, users, currentUser }) {
  const [showDetails, setShowDetails] = useState(false);

  const payer = users.find(
    (user) => user.id === expense.payerId
  );

  const splits = expense.splits || [];

  const splitTypeLabel =
    expense.splitType === "CUSTOM" ? "Custom split" : "Equal split";

  return (
    <article className="modern-expense-card">
      <div className="modern-expense-main">
        <div className="modern-expense-icon">₹</div>

        <div className="modern-expense-info">
          <h3>{expense.description || "Expense"}</h3>
          <p>Paid by <strong>{payer?.name || "Unknown member"}</strong></p>

          <div className="modern-expense-meta">
            <span>{splitTypeLabel}</span>
            <span>
              {expense.createdAt
                ? new Date(expense.createdAt).toLocaleDateString("en-IN")
                : ""}
            </span>
          </div>
        </div>

        <div className="modern-expense-total">
          <strong>{formatCurrency(expense.amount)}</strong>
          <span>{splits.length} participants</span>
        </div>
      </div>

      <button
        type="button"
        className="view-split-button"
        aria-expanded={showDetails}
        onClick={() => setShowDetails((previous) => !previous)}
      >
        <span>{showDetails ? "Hide split details" : "View split details"}</span>
        <span className={`split-chevron ${showDetails ? "rotated" : ""}`}>
          ⌄
        </span>
      </button>

      {showDetails && (
        <div className="modern-split-panel">
          <div className="split-panel-heading">
            <div>
              <h4>Expense breakdown</h4>
              <p>Here's everyone's share of this expense.</p>
            </div>
            <span className="split-type-pill">{splitTypeLabel}</span>
          </div>

          {splits.length > 0 ? (
            <div className="modern-split-list">
              {splits.map((split) => {
                const participant = users.find(
                  (user) => user.id === split.userId
                );

                return (
                  <div className="modern-split-row" key={split.userId}>
                    <div className="split-member">
                      <div className="split-avatar">
                        {participant?.name?.charAt(0)?.toUpperCase() || "?"}
                      </div>

                      <div className="split-member-name">
                        <strong>{participant?.name || "Unknown member"}</strong>

                        {split.userId === currentUser?.id && <span>You</span>}

                        {split.userId === expense.payerId && (
                          <span className="payer-tag">Paid</span>
                        )}
                      </div>
                    </div>

                    <strong className="split-member-amount">
                      {formatCurrency(split.amount)}
                    </strong>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="muted">
              Split details are not available for this expense.
            </p>
          )}

          <div className="split-panel-footer">
            <span>Total expense</span>
            <strong>{formatCurrency(expense.amount)}</strong>
          </div>
        </div>
      )}
    </article>
  );
}

export default ExpenseCard;