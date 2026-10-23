
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function Invitations() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  async function fetchInvitations() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/rooms/invitations");

      setInvitations(
        response.data.data.invitations || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load invitations."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInvitations();
  }, []);

  async function handleAccept(invitation) {
    const roomId =
      invitation.roomId?._id || invitation.roomId;

    if (!roomId) {
      setError("The invitation's room could not be found.");
      return;
    }

    try {
      setActionLoading(String(roomId));
      setError("");

      await api.patch(
        `/rooms/${roomId}/members/accept`
      );

      await fetchInvitations();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to accept the invitation."
      );
    } finally {
      setActionLoading("");
    }
  }

  if (loading) {
    return (
      <div className="page-container">
        <p>Loading invitations...</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-heading">
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h1>Invitations</h1>
        <p className="muted">
          Manage invitations to join expense-sharing rooms.
        </p>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {invitations.length === 0 ? (
        <div className="empty-state">
          <h3>No pending invitations</h3>
          <p>
            Invitations sent to your registered email will appear here.
          </p>

          <Link to="/dashboard" className="primary-button">
            Back to Dashboard
          </Link>
        </div>
      ) : (
        <div className="invitation-list">
          {invitations.map((invitation) => {
            const room = invitation.roomId;
            const roomId = room?._id;
            const roomName = room?.name || "Invited room";
            const isActive = room?.status === "ACTIVE";

            return (
              <article
                className="invitation-card"
                key={invitation._id}
              >
                <div className="invitation-main">
                  <div className="room-icon">
                    {roomName.charAt(0).toUpperCase()}
                  </div>

                  <div className="invitation-info">
                    <h3>{roomName}</h3>
                    <p className="muted">
                      Invitation for {invitation.email}
                    </p>
                    <span className="invitation-status pending">
                      PENDING
                    </span>
                  </div>
                </div>

                {isActive && (
                  <div className="invitation-actions">
                    <button
                      type="button"
                      className="primary-button"
                      disabled={
                        actionLoading === String(roomId)
                      }
                      onClick={() => handleAccept(invitation)}
                    >
                      {actionLoading === String(roomId)
                        ? "Accepting..."
                        : "Accept"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Invitations;
