import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext" ;

function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function RoomHistory() {
  const { currentUser, rooms, users, expenses } = useApp();
  
  // Only show ended rooms that this user belongs to.
  const endedRooms = rooms.filter(
    (room) =>
      room.status === "ENDED" &&
      room.memberIds?.includes(currentUser?.id)
  );

  function getRoomMembers(room) {
    return room.memberIds
      .map((memberId) => users.find((user) => user.id === memberId))
      .filter(Boolean);
  }

  function getRoomExpenseTotal(roomId) {
    return expenses
      .filter((expense) => expense.roomId === roomId)
      .reduce(
        (total, expense) => total + (Number(expense.amount) || 0),
        0
      );
  }

  return (
    <div className="dashboard">
      <section className="dashboard-welcome">
        <div>
          <p className="eyebrow">YOUR ARCHIVE</p>
          <h1>Room History</h1>
          <p className="muted">
            Look back at your completed trips, dinners, and shared expenses.
          </p>
        </div>

        <span className="count-badge">
          {endedRooms.length} ended {endedRooms.length === 1 ? "room" : "rooms"}
        </span>
      </section>

      {endedRooms.length === 0 ? (
        <div className="empty-state">
          <h3>No room history yet</h3>
          <p>
            Rooms will appear here after their owner ends them.
          </p>
          <Link to="/dashboard" className="primary-button">
            Back to dashboard
          </Link>
        </div>
      ) : (
        <div className="room-grid">
          {endedRooms.map((room) => {
            const members = getRoomMembers(room);
            const total = getRoomExpenseTotal(room.id);

            return (
              <article className="room-card" key={room.id}>
                <div className="room-card-top">
                  <div className="room-icon">
                    {room.name?.charAt(0)?.toUpperCase() || "R"}
                  </div>
                  <span className="history-status-badge">Ended</span>
                </div>

                <h3>{room.name}</h3>
                <p className="muted">
                  {room.description || "No description"}
                </p>

                <div className="room-meta">
                  <span>{members.length} members</span>
                  <span>
                    Ended{" "}
                    {room.endedAt
                      ? new Date(room.endedAt).toLocaleDateString("en-IN")
                      : "previously"}
                  </span>
                </div>

                <div className="room-card-total">
                  <span>Total expenses</span>
                  <strong>{formatCurrency(total)}</strong>
                </div>

                <div className="room-card-actions">
                  <Link
                    to={`/rooms/${room.id}`}
                    className="primary-button"
                  >
                    View history
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default RoomHistory;