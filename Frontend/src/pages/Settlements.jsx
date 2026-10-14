import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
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

function Settlements() {
  const { roomId } = useParams();

  const {
    currentUser,
    users,
    rooms,
    expenses,
    settlements,
    addSettlement,
    updateSettlement,
  } = useApp();

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const room = rooms.find((item) => item.id === roomId);

  const roomUsers = useMemo(() => {
    if (!room) return [];

    return room.memberIds
      .map((memberId) => users.find((user) => user.id === memberId))
      .filter(Boolean);
  }, [room, users]);

  const roomExpenses = expenses.filter(
    (expense) => expense.roomId === roomId
  );

  const roomSettlements = settlements.filter(
    (settlement) => settlement.roomId === roomId
  );
  const hasUnresolvedSettlement = roomSettlements.some(
  (settlement) =>
    settlement.status === "PENDING" ||
    settlement.status === "AWAITING_CONFIRMATION"
);

  const isMember = room?.memberIds.includes(currentUser?.id);

  const balances = useMemo(
  () => calculateMemberBalances(roomUsers, roomExpenses, roomSettlements),
  [roomUsers, roomExpenses, roomSettlements]
);

  const suggestions = useMemo(
    () => calculateSuggestedPayments(balances),
    [balances]
  );

  function generateSettlements() {
    setError("");
    setMessage("");
    if (hasUnresolvedSettlement) {
    setMessage("Resolve pending payments before generating settlements.");
    return;
    }
    if (!room || !isMember) {
      setError("You are not a member of this room.");
      return;
    }

    if (room.status !== "ACTIVE") {
      setError("Settlements cannot be generated for an ended room.");
      return;
    }

    if (suggestions.length === 0) {
      setMessage("There are no outstanding balances to settle.");
      return;
    }

    let createdCount = 0;

    for (const suggestion of suggestions) {
      const amountInPaise = Math.round(suggestion.amount * 100);

      const alreadyExists = roomSettlements.some((settlement) => {
      const isSamePayment =
        settlement.payerId === suggestion.fromUserId &&
        settlement.receiverId === suggestion.toUserId;

      const isStillActive =
        settlement.status === "PENDING" ||
        settlement.status === "AWAITING_CONFIRMATION";

        return isSamePayment && isStillActive;
        });

      if (alreadyExists) continue;

      addSettlement({
        roomId,
        payerId: suggestion.fromUserId,
        receiverId: suggestion.toUserId,
        amount: suggestion.amount,
      });

      createdCount++;
    }

    setMessage(
      createdCount > 0
        ? `${createdCount} settlement(s) generated successfully.`
        : "These settlements already exist. No duplicates were created."
    );
  }

  function markAsPaid(settlement) {
    setError("");
    setMessage("");

    if (settlement.payerId !== currentUser?.id) {
      setError("Only the person who owes the money can mark it as paid.");
      return;
    }

    if (settlement.status !== "PENDING") {
      setError("This settlement is no longer awaiting payment.");
      return;
    }

    updateSettlement(settlement.id, {
      status: "AWAITING_CONFIRMATION",
      paidAt: new Date().toISOString(),
    });

    setMessage("Payment marked as paid. Waiting for the receiver to confirm.");
  }

  function confirmPayment(settlement) {
    setError("");
    setMessage("");

    if (settlement.receiverId !== currentUser?.id) {
      setError("Only the receiver can confirm this payment.");
      return;
    }

    if (settlement.status !== "AWAITING_CONFIRMATION") {
      setError("This settlement is not awaiting confirmation.");
      return;
    }

    updateSettlement(settlement.id, {
      status: "COMPLETED",
      confirmedAt: new Date().toISOString(),
    });

    setMessage("Payment confirmed. Settlement completed!");
  }

  function rejectPayment(settlement) {
    setError("");
    setMessage("");

    if (settlement.receiverId !== currentUser?.id) {
      setError("Only the receiver can reject this payment.");
      return;
    }

    if (settlement.status !== "AWAITING_CONFIRMATION") {
      setError("Only payments awaiting confirmation can be rejected.");
      return;
    }

    updateSettlement(settlement.id, {
      status: "REJECTED",
      rejectedAt: new Date().toISOString(),
    });

    setMessage("Payment rejected. The settlement has not been completed.");
  }

  function getUserName(userId) {
    return users.find((user) => user.id === userId)?.name || "Unknown user";
  }

  function getStatusLabel(status) {
    const labels = {
      PENDING: "Pending payment",
      AWAITING_CONFIRMATION: "Awaiting confirmation",
      COMPLETED: "Completed",
      REJECTED: "Rejected",
    };

    return labels[status] || status;
  }

  if (!room || !isMember) {
    return (
      <div className="empty-state">
        <h2>Access denied</h2>
        <p>You are not a member of this room, or the room doesn't exist.</p>
        <Link to="/dashboard" className="primary-button">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const pendingCount = roomSettlements.filter(
    (item) => item.status === "PENDING"
  ).length;

  const awaitingCount = roomSettlements.filter(
    (item) => item.status === "AWAITING_CONFIRMATION"
  ).length;

  const completedCount = roomSettlements.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  return (
    <div className="settlements-page">
      <div className="settlements-header">
        <div>
          <p className="eyebrow">ROOM SETTLEMENTS</p>
          <h1>{room.name}</h1>
          <p className="muted">
            Track payments between room members.
          </p>
        </div>

        <Link to={`/rooms/${roomId}`} className="secondary-button">
          Back to room
        </Link>
      </div>

      {message && (
        <div className="settlement-message" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="settlement-error" role="alert">
          {error}
        </div>
      )}

      <div className="settlement-stats">
        <article className="stat-card">
          <p>Pending payment</p>
          <h2>{pendingCount}</h2>
        </article>

        <article className="stat-card">
          <p>Awaiting confirmation</p>
          <h2>{awaitingCount}</h2>
        </article>

        <article className="stat-card">
          <p>Completed</p>
          <h2>{completedCount}</h2>
        </article>
      </div>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Suggested settlements</h2>
            <p className="muted">
              Generate payment records from the current room balances.
            </p>
          </div>
        </div>

        {suggestions.length === 0 ? (
          <div className="empty-state">
            <h3>No outstanding balances</h3>
            <p>There are no suggested payments based on the current expenses.</p>
          </div>
        ) : (
          <div className="suggested-payments">
            {suggestions.map((item, index) => (
              <div
                className="suggested-payment-row"
                key={`${item.fromUserId}-${item.toUserId}-${index}`}
              >
                <div className="payment-people">
                  <strong>{item.fromName}</strong>
                  <span>pays</span>
                  <strong>{item.toName}</strong>
                </div>

                <strong className="payment-amount">
                  {formatCurrency(item.amount)}
                </strong>
              </div>
            ))}
          </div>
        )}

        {room.status === "ACTIVE" && (
          <button
            type="button"
            className="primary-button generate-settlements-button"
            onClick={generateSettlements}
          >
            Generate settlements
          </button>
          
        )}
        {hasUnresolvedSettlement && (
        <p className="muted">
            Resolve pending payments before generating settlements.
        </p>
        )}

        {room.status !== "ACTIVE" && (
          <p className="muted">
            This room has ended. You can still view existing settlements.
          </p>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Payment records</h2>
            <p className="muted">
              Mark payments, confirm receipts, and track their status.
            </p>
          </div>
          <span className="count-badge">
            {roomSettlements.length} total
          </span>
        </div>

        {roomSettlements.length === 0 ? (
          <div className="empty-state">
            <h3>No settlements generated yet</h3>
            <p>
              Generate settlements above to create payment records.
            </p>
          </div>
        ) : (
          <div className="settlement-record-list">
            {roomSettlements.map((settlement) => {
              const isPayer = settlement.payerId === currentUser?.id;
              const isReceiver = settlement.receiverId === currentUser?.id;

              return (
                <article
                  className="settlement-record"
                  key={settlement.id}
                >
                  <div className="settlement-record-icon">₹</div>

                  <div className="settlement-record-info">
                    <strong>
                      {getUserName(settlement.payerId)}
                      {" → "}
                      {getUserName(settlement.receiverId)}
                    </strong>

                    <span className="muted">
                      {isPayer
                        ? "You are paying"
                        : isReceiver
                          ? "You are receiving"
                          : "Room payment"}
                    </span>

                    <span
                      className={`settlement-status status-${settlement.status.toLowerCase()}`}
                    >
                      {getStatusLabel(settlement.status)}
                    </span>
                  </div>

                  <div className="settlement-record-actions">
                    <strong className="settlement-record-amount">
                      {formatCurrency(settlement.amount)}
                    </strong>

                    {isPayer && settlement.status === "PENDING" && (
                      <button
                        type="button"
                        className="primary-button"
                        onClick={() => markAsPaid(settlement)}
                      >
                        I Paid
                      </button>
                    )}

                    {isReceiver &&
                      settlement.status === "AWAITING_CONFIRMATION" && (
                        <div className="settlement-action-buttons">
                          <button
                            type="button"
                            className="primary-button"
                            onClick={() => confirmPayment(settlement)}
                          >
                            Confirm
                          </button>

                          <button
                            type="button"
                            className="danger-button"
                            onClick={() => rejectPayment(settlement)}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Settlements;
