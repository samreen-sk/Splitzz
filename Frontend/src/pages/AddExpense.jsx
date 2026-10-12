import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useApp } from "../context/AppContext";

function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function AddExpense() {
  const { roomId } = useParams();
  const navigate = useNavigate();

  const {
    currentUser,
    users,
    rooms,
    addExpense,
  } = useApp();

  const room = rooms.find((item) => item.id === roomId);

  const roomUsers = room
    ? (room.memberIds || [])
        .map((id) => users.find((user) => user.id === id))
        .filter(Boolean)
    : [];

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [payerId, setPayerId] = useState(currentUser?.id || "");
  const [splitType, setSplitType] = useState("EQUAL");
  const [participantIds, setParticipantIds] = useState(
    currentUser ? [currentUser.id] : []
  );
  const [customAmounts, setCustomAmounts] = useState({});
  const [error, setError] = useState("");

  if (!room) {
    return (
      <div className="empty-state">
        <h2>Room not found</h2>
        <Link to="/dashboard" className="primary-button">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const isMember = room.memberIds?.includes(currentUser?.id);
  const isActive = room.status === "ACTIVE";

  if (!isMember) {
    return (
      <div className="empty-state">
        <h2>Access denied</h2>
        <p>You are not a member of this room.</p>
        <Link to="/dashboard" className="primary-button">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if (!isActive) {
    return (
      <div className="empty-state">
        <h2>Room has ended</h2>
        <p>You cannot add expenses to an ended room.</p>
        <Link
          to={`/rooms/${room.id}`}
          className="primary-button"
        >
          Back to Room
        </Link>
      </div>
    );
  }

  function handleParticipantChange(userId, checked) {
    setParticipantIds((current) =>
      checked
        ? [...current, userId]
        : current.filter((id) => id !== userId)
    );

    setCustomAmounts((current) => ({
      ...current,
      [userId]: current[userId] ?? "",
    }));

    setError("");
  }

  function handleCustomAmountChange(userId, value) {
    setCustomAmounts((current) => ({
      ...current,
      [userId]: value,
    }));
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    const trimmedDescription = description.trim();
    const numericAmount = Number(amount);
    const amountInCents = Math.round(numericAmount * 100);

    if (!trimmedDescription) {
      setError("Please enter an expense description.");
      return;
    }

    if (!Number.isFinite(numericAmount) || amountInCents <= 0) {
      setError("Enter a valid amount greater than ₹0.");
      return;
    }

    if (!date) {
      setError("Please select the expense date.");
      return;
    }

    if (date > new Date().toISOString().slice(0, 10)) {
      setError("Expense date cannot be in the future.");
      return;
    }

    if (!room.memberIds?.includes(payerId)) {
      setError("Select a valid room member who paid.");
      return;
    }

    if (participantIds.length === 0) {
      setError("Select at least one participant.");
      return;
    }

    const participantShares = participantIds.map((userId) => ({
      userId,
      amount:
        splitType === "EQUAL"
          ? 0
          : Number(customAmounts[userId]),
    }));

    let splits;

    if (splitType === "EQUAL") {
      const baseShare = Math.floor(
        amountInCents / participantIds.length
      );

      let remainder =
        amountInCents - baseShare * participantIds.length;

      splits = participantIds.map((userId) => {
        const extraCent = remainder > 0 ? 1 : 0;
        remainder -= extraCent;

        return {
          userId,
          amount: (baseShare + extraCent) / 100,
        };
      });
    } else {
      const invalidCustomAmount = participantShares.some(
        (share) =>
          !Number.isFinite(share.amount) ||
          share.amount < 0 ||
          !Number.isInteger(Math.round(share.amount * 100))
      );

      if (invalidCustomAmount) {
        setError("Enter a valid non-negative amount for each participant.");
        return;
      }

      const customTotalCents = participantShares.reduce(
        (total, share) =>
          total + Math.round(share.amount * 100),
        0
      );

      if (customTotalCents !== amountInCents) {
        setError(
          `Custom shares must add up to ${formatCurrency(numericAmount)}.`
        );
        return;
      }

      splits = participantShares.map((share) => ({
        userId: share.userId,
        amount: Math.round(share.amount * 100) / 100,
      }));
    }

    addExpense({
      roomId: room.id,
      description: trimmedDescription,
      amount: amountInCents / 100,
      date,
      payerId,
      splitType,
      participantIds: [...participantIds],
      splits,
    });

    navigate(`/rooms/${room.id}`);
  }

  return (
    <div className="page-container">
      <div className="page-heading">
        <Link
          to={`/rooms/${room.id}`}
          className="back-link"
        >
          ← Back to {room.name}
        </Link>

        <p className="eyebrow">EXPENSE MANAGEMENT</p>
        <h1>Add an expense</h1>
        <p className="muted">
          Record a shared expense and decide how to split it.
        </p>
      </div>

      <form className="expense-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="expenseDescription">
            Expense description *
          </label>
          <input
            id="expenseDescription"
            type="text"
            placeholder="e.g. Dinner, groceries, taxi"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div className="expense-form-grid">
          <div className="form-group">
            <label htmlFor="expenseAmount">Amount (₹) *</label>
            <input
              id="expenseAmount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="expenseDate">Expense date *</label>
            <input
              id="expenseDate"
              type="date"
              max={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="payer">Who paid? *</label>
          <select
            id="payer"
            value={payerId}
            onChange={(event) => setPayerId(event.target.value)}
            required
          >
            <option value="">Select payer</option>
            {roomUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
                {user.id === currentUser?.id ? " (You)" : ""}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="expense-fieldset">
          <legend>Who participated? *</legend>
          <p className="muted">
            Select the members who should share this expense.
          </p>

          <div className="participant-list">
            {roomUsers.map((user) => (
              <label
                className="participant-option"
                key={user.id}
              >
                <input
                  type="checkbox"
                  checked={participantIds.includes(user.id)}
                  onChange={(event) =>
                    handleParticipantChange(
                      user.id,
                      event.target.checked
                    )
                  }
                />

                <span>
                  {user.name}
                  {user.id === currentUser?.id ? " (You)" : ""}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="form-group">
          <label htmlFor="splitType">Split method *</label>
          <select
            id="splitType"
            value={splitType}
            onChange={(event) => {
              setSplitType(event.target.value);
              setError("");
            }}
          >
            <option value="EQUAL">Split equally</option>
            <option value="CUSTOM">Custom amounts</option>
          </select>
        </div>

        {participantIds.length > 0 && (
          <section className="split-preview">
            <h3>Split preview</h3>

            {splitType === "EQUAL" ? (
              <>
                {participantIds.map((userId) => {
                  const user = roomUsers.find(
                    (item) => item.id === userId
                  );

                  const totalCents = Math.round(
                    (Number(amount) || 0) * 100
                  );
                  const base = Math.floor(
                    totalCents / participantIds.length
                  );
                  const index = participantIds.indexOf(userId);
                  const extra =
                    index < totalCents -
                      base * participantIds.length
                      ? 1
                      : 0;

                  return (
                    <div className="split-preview-row" key={userId}>
                      <span>{user?.name || "Member"}</span>
                      <strong>
                        {formatCurrency((base + extra) / 100)}
                      </strong>
                    </div>
                  );
                })}
              </>
            ) : (
              <>
                {participantIds.map((userId) => {
                  const user = roomUsers.find(
                    (item) => item.id === userId
                  );

                  return (
                    <div className="custom-split-row" key={userId}>
                      <label htmlFor={`custom-${userId}`}>
                        {user?.name || "Member"}
                      </label>

                      <input
                        id={`custom-${userId}`}
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                        value={customAmounts[userId] ?? ""}
                        onChange={(event) =>
                          handleCustomAmountChange(
                            userId,
                            event.target.value
                          )
                        }
                        required
                      />
                    </div>
                  );
                })}

                <p className="muted">
                  Custom shares must total{" "}
                  {formatCurrency(Number(amount) || 0)}.
                </p>
              </>
            )}
          </section>
        )}

        {error && <p className="form-error">{error}</p>}

        <div className="form-actions">
          <Link
            to={`/rooms/${room.id}`}
            className="secondary-button"
          >
            Cancel
          </Link>

          <button type="submit" className="primary-button">
            Save expense
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddExpense;