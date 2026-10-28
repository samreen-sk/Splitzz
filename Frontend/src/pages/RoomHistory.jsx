
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function RoomHistory() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchHistory() {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/rooms/history");
        const rooms = response.data.data.rooms || [];

        const historyData = await Promise.all(
          rooms.map(async (room) => {
            const roomId = String(room._id || room.id);

            const [membersResponse, expensesResponse, settlementsResponse] =
              await Promise.all([
                api.get(`/rooms/${roomId}/members`),
                api.get(`/rooms/${roomId}/expenses`),
                api.get(`/rooms/${roomId}/settlements`),
              ]);

            const members =
              membersResponse.data.data.members || [];
            const expenses =
              expensesResponse.data.data.expenses || [];
            const settlements =
              settlementsResponse.data.data.settlements || [];

            const totalExpenses = expenses.reduce(
              (total, expense) =>
                total + (Number(expense.amount) || 0),
              0
            );

            return {
              ...room,
              id: roomId,
              members,
              expenses,
              settlements,
              totalExpenses,
            };
          })
        );

        if (!cancelled) {
          setHistory(historyData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Failed to load room history. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="dashboard">
        <h1>Room History</h1>
        <p className="muted">Loading your room history...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard">
        <h1>Room History</h1>
        <p className="form-error" role="alert">{error}</p>
        <button
          className="primary-button"
          onClick={() => window.location.reload()}
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <section className="dashboard-welcome">
        <div>
          <p className="eyebrow">YOUR ARCHIVE</p>
          <h1>Room History</h1>
          <p className="muted">
            Review your completed rooms and their expenses.
          </p>
        </div>
        <span className="count-badge">
          {history.length} completed{" "}
          {history.length === 1 ? "room" : "rooms"}
        </span>
      </section>

      {history.length === 0 ? (
        <div className="empty-state">
          <h3>No room history yet</h3>
          <p>
            Completed rooms will appear here after they are ended.
          </p>
          <Link to="/dashboard" className="primary-button">
            Back to dashboard
          </Link>
        </div>
      ) : (
        <div className="room-grid">
          {history.map((room) => (
            <article className="room-card" key={room.id}>
              <div className="room-card-top">
                <div className="room-icon">
                  {room.name?.charAt(0)?.toUpperCase() || "R"}
                </div>
                <span className="history-status-badge">
                  Completed
                </span>
              </div>

              <h3>{room.name}</h3>

              <p className="muted">
                {room.description || "No description"}
              </p>

              <div className="room-meta">
                <span>
                  {room.members.length} members
                </span>
                <span>
                  Ended{" "}
                  {room.endedAt
                    ? new Date(room.endedAt).toLocaleDateString("en-IN")
                    : "—"}
                </span>
              </div>

              <div className="room-card-total">
                <span>Total expenses</span>
                <strong>
                  {formatCurrency(room.totalExpenses)}
                </strong>
              </div>

              <div className="room-meta">
                <span>Expenses: {room.expenses.length}</span>
                <span>
                  Settlements: {room.settlements.length}
                </span>
              </div>

              <div className="room-card-actions">
                <Link
                  to={`/rooms/${room.id}`}
                  className="primary-button"
                >
                  View room details
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default RoomHistory;
