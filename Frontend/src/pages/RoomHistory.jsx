import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

function RoomHistory() {
  const { currentUser, rooms } = useApp();

  const pastRooms = rooms.filter(
    (room) =>
      room.status === "ENDED" &&
      room.memberIds?.includes(currentUser?.id)
  );

  return (
    <div className="page-container">
      <div className="page-heading">
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h1>Room History</h1>
        <p className="muted">
          View your completed and ended expense-sharing rooms.
        </p>
      </div>

      {pastRooms.length === 0 ? (
        <div className="empty-state">
          <h3>No past rooms yet</h3>
          <p>
            Rooms you end will appear here. Make sure all settlements
            are completed before ending a room.
          </p>

          <Link to="/dashboard" className="primary-button">
            Back to Dashboard
          </Link>
        </div>
      ) : (
        <div className="room-grid">
          {pastRooms.map((room) => (
            <article className="room-card" key={room.id}>
              <div className="room-card-top">
                <div className="room-icon">
                  {room.name?.charAt(0)?.toUpperCase() || "R"}
                </div>

                <span className="ended-status-badge">Ended</span>
              </div>

              <h3>{room.name}</h3>

              <p className="muted">
                {room.description || "No description"}
              </p>

              <div className="room-meta">
                <span>{room.memberIds?.length || 0} members</span>
                <span>
                  Ended room
                </span>
              </div>

              <div className="room-card-actions">
                <Link
                  to={`/rooms/${room.id}`}
                  className="primary-button"
                >
                  View room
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