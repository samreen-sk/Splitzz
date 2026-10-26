import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import api from "../services/api";
import { calculateSuggestedPayments } from "../utils/balanceUtils";
import Toast from "../components/common/Toast";

function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function Settlements() {
  const { roomId } = useParams();
  const { currentUser } = useApp();

  const [room, setRoom] = useState(null);
  const [members, setMembers] = useState([]);
  const [balances, setBalances] = useState([]);
  const [roomSettlements, setRoomSettlements] = useState([]);

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [toast, setToast] = useState({
  type: "error",
  message: ""
});

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [
        roomResponse,
        membersResponse,
        balancesResponse,
        settlementsResponse,
      ] = await Promise.all([
        api.get(`/rooms/${roomId}`),
        api.get(`/rooms/${roomId}/members`),
        api.get(`/rooms/${roomId}/balances`),
        api.get(`/rooms/${roomId}/settlements`),
      ]);

      const fetchedRoom = roomResponse.data.data.room;

      setRoom({
        ...fetchedRoom,
        id: String(fetchedRoom._id),
        createdBy: String(
          fetchedRoom.createdBy?._id || fetchedRoom.createdBy
        ),
      });

      setMembers(membersResponse.data.data.members || []);
      setBalances(balancesResponse.data.data.balances || []);
      setRoomSettlements(
        settlementsResponse.data.data.settlements || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message || error.message ||
          "Unable to generate settlements. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [roomId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const memberIds = useMemo(
    () =>
      new Set(
        members
          .filter((member) => member.userId)
          .map((member) =>
            String(member.userId._id || member.userId.id)
          )
      ),
    [members]
  );

  const currentUserId = String(currentUser?.id || "");

  const isMember = memberIds.has(currentUserId);

  const normalizedBalances = useMemo(
    () =>
      balances.map((member) => ({
        userId: String(member.userId),
        name: member.name,
        email: member.email,
        netBalancePaise: Math.round(
          (Number(member.balance) || 0) * 100
        ),
      })),
    [balances]
  );

  const suggestions = useMemo(
    () => calculateSuggestedPayments(normalizedBalances),
    [normalizedBalances]
  );

  const hasUnresolvedSettlement = roomSettlements.some(
    (settlement) =>
      settlement.status === "PENDING" ||
      settlement.status === "AWAITING_CONFIRMATION"
  );

  const pendingCount = roomSettlements.filter(
    (item) => item.status === "PENDING"
  ).length;

  const awaitingCount = roomSettlements.filter(
    (item) => item.status === "AWAITING_CONFIRMATION"
  ).length;

  const completedCount = roomSettlements.filter(
    (item) => item.status === "COMPLETED"
  ).length;

  function getStatusLabel(status) {
    const labels = {
      PENDING: "Pending payment",
      AWAITING_CONFIRMATION: "Awaiting confirmation",
      COMPLETED: "Completed",
      REJECTED: "Rejected",
    };

    return labels[status] || status;
  }

 
async function runAction(action, successMessage) {
  try {
    setActionLoading(action.key);
    setError("");
    setMessage("");
    setToast({ type: "error", message: "" });

    await action.request();

    setToast({
      type: "success",
      message: successMessage,
    });

    await loadData();
  } catch (error) {
    setToast({
      type: "error",
      message:
        error.response?.data?.message ||
        error.message ||
        "The action failed. Please try again.",
    });
  } finally {
    setActionLoading("");
  }
}


  

async function generateSettlements() {
  setError("");
  setMessage("");
  setToast({ type: "error", message: "" });

  try {
    setActionLoading("generate");

    const response = await api.post(
      `/rooms/${roomId}/settlements/generate`
    );

    setToast({
      type: "success",
      message:
        response.data.message ||
        "Settlements generated successfully.",
    });

    await loadData();
  } catch (error) {
    setToast({
      type: "error",
      message:
        error.response?.data?.message ||
        error.message ||
        "Resolve pending payments before generating new settlements.",
    });
  } finally {
    setActionLoading("");
  }
}

  async function markAsPaid(settlement) {
    await runAction(
      {
        key: String(settlement._id),
        request: () =>
          api.patch(`/rooms/settlements/${settlement._id}/paid`),
      },
      "Payment marked as paid. Waiting for confirmation."
    );
  }

  async function confirmPayment(settlement) {
    await runAction(
      {
        key: String(settlement._id),
        request: () =>
          api.patch(`/rooms/settlements/${settlement._id}/confirm`),
      },
      "Payment confirmed successfully."
    );
  }

  async function rejectPayment(settlement) {
    const confirmed = window.confirm(
      "Reject this payment confirmation? The outstanding balance will remain."
    );

    if (!confirmed) return;

    await runAction(
      {
        key: String(settlement._id),
        request: () =>
          api.patch(`/rooms/settlements/${settlement._id}/reject`),
      },
      "Payment rejected. The outstanding balance remains."
    );
  }

  if (loading) {
    return <div className="empty-state">Loading settlements...</div>;
  }

  if (error && !room) {
    return (
      <div className="empty-state">
        <h2>Unable to load settlements</h2>
        <p>{error}</p>
        <Link to="/dashboard" className="primary-button">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!room || !isMember) {
    return (
      <div className="empty-state">
        <h2>Access denied</h2>
        <p>You are not a joined member of this room.</p>
        <Link to="/dashboard" className="primary-button">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="settlements-page">
       <Toast
      type={toast.type}
      message={toast.message}
      onClose={() =>
        setToast({ type: "error", message: "" })
      }

    />

      <div className="settlements-header">
        <div>
          <p className="eyebrow">ROOM SETTLEMENTS</p>
          <h1>{room.name}</h1>
          <p className="muted">
            Track payments between room members.
          </p>
        </div>

        <Link
          to={`/rooms/${roomId}`}
          className="secondary-button"
        >
          Back to room
        </Link>
      </div>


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
            <h2>Current balances</h2>
            <p className="muted">
              Positive means money owed to a member; negative means they owe money.
            </p>
          </div>
        </div>

        <div className="balance-grid">
          {balances.map((member) => (
            <article className="balance-card" key={String(member.userId)}>
              <strong>{member.name}</strong>
              <p className="muted">{member.email}</p>
              <h3>{formatCurrency(member.balance)}</h3>
              <span className="muted">
                {member.balance > 0
                  ? "Should receive"
                  : member.balance < 0
                    ? "Owes money"
                    : "Settled"}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Suggested settlements</h2>
            <p className="muted">
              Suggested payments from the current backend balances.
            </p>
          </div>
        </div>

        {suggestions.length === 0 ? (
          <div className="empty-state">
            <h3>No outstanding balances</h3>
            <p>There are no suggested payments based on current balances.</p>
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
            disabled={
              Boolean(actionLoading) ||
              hasUnresolvedSettlement ||
              suggestions.length === 0
            }
            onClick={generateSettlements}
          >
            {actionLoading === "generate"
              ? "Generating..."
              : "Generate settlements"}
          </button>
        )}

        {hasUnresolvedSettlement && (
  <p className="muted">
    You have pending payments. Complete or reject the existing
    payment before generating new settlements.
  </p>
)}

        {room.status !== "ACTIVE" && (
          <p className="muted">
            This room has ended. Existing settlements remain visible.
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
            <p>Generate settlements above to create payment records.</p>
          </div>
        ) : (
          <div className="settlement-record-list">
            {roomSettlements.map((settlement) => {
              const fromId = String(
                settlement.from?._id || settlement.from
              );
              const toId = String(
                settlement.to?._id || settlement.to
              );

              const isPayer = fromId === currentUserId;
              const isReceiver = toId === currentUserId;

              return (
                <article
                  className="settlement-record"
                  key={settlement._id}
                >
                  <div className="settlement-record-icon">₹</div>

                  <div className="settlement-record-info">
                    <strong>
                      {settlement.from?.name || "Unknown member"}
                      {" → "}
                      {settlement.to?.name || "Unknown member"}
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
                        disabled={Boolean(actionLoading)}
                        onClick={() => markAsPaid(settlement)}
                      >
                        {actionLoading === String(settlement._id)
                          ? "Updating..."
                          : "I Paid"}
                      </button>
                    )}

                    {isReceiver &&
                      settlement.status === "AWAITING_CONFIRMATION" && (
                        <div className="settlement-action-buttons">
                          <button
                            type="button"
                            className="primary-button"
                            disabled={Boolean(actionLoading)}
                            onClick={() => confirmPayment(settlement)}
                          >
                            Confirm
                          </button>

                          <button
                            type="button"
                            className="danger-button"
                            disabled={Boolean(actionLoading)}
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
