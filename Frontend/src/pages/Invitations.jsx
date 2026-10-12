import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

function Invitations() {
  const {
    currentUser,
    users,
    rooms,
    invitations,
    addMember,
    updateInvitation,
  } = useApp();

  const myInvitations = invitations.filter(
    (invitation) =>
      invitation.userId === currentUser?.id ||
      invitation.email?.toLowerCase() ===
        currentUser?.email?.toLowerCase()
  );

  function handleAccept(invitation) {
    const room = rooms.find(
      (item) => item.id === invitation.roomId
    );

    if (!room) {
      window.alert("This room no longer exists.");
      return;
    }

    if (room.status !== "ACTIVE") {
      window.alert("You cannot join an ended room.");
      return;
    }

    const alreadyMember = room.memberIds?.includes(currentUser.id);

    if (!alreadyMember) {
      addMember(room.id, currentUser.id);
    }

    updateInvitation(invitation.id, {
      status: "ACCEPTED",
      userId: currentUser.id,
      respondedAt: new Date().toISOString(),
    });
  }

  function handleReject(invitation) {
    updateInvitation(invitation.id, {
      status: "REJECTED",
      respondedAt: new Date().toISOString(),
    });
  }

  function getInviterName(invitedBy) {
    return (
      users.find((user) => user.id === invitedBy)?.name ||
      "A room member"
    );
  }

  function getInvitationRoom(invitation) {
    return rooms.find((room) => room.id === invitation.roomId);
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

      {myInvitations.length === 0 ? (
        <div className="empty-state">
          <h3>No invitations yet</h3>
          <p>
            When someone invites you to a room, it will appear here.
          </p>

          <Link to="/dashboard" className="primary-button">
            Back to Dashboard
          </Link>
        </div>
      ) : (
        <div className="invitation-list">
          {myInvitations.map((invitation) => {
            const room = getInvitationRoom(invitation);
            const isPending = invitation.status === "PENDING";

            return (
              <article
                className="invitation-card"
                key={invitation.id}
              >
                <div className="invitation-main">
                  <div className="room-icon">
                    {room?.name?.charAt(0)?.toUpperCase() || "R"}
                  </div>

                  <div className="invitation-info">
                    <h3>{room?.name || "Room unavailable"}</h3>

                    <p className="muted">
                      Invited by {getInviterName(invitation.invitedBy)}
                    </p>

                    <p className="muted">
                      {room?.description || "No description"}
                    </p>

                    <span
                      className={
                        isPending
                          ? "invitation-status pending"
                          : invitation.status === "ACCEPTED"
                            ? "invitation-status accepted"
                            : "invitation-status rejected"
                      }
                    >
                      {invitation.status}
                    </span>
                  </div>
                </div>

                {isPending && room?.status === "ACTIVE" && (
                  <div className="invitation-actions">
                    <button
                      type="button"
                      className="primary-button"
                      onClick={() => handleAccept(invitation)}
                    >
                      Accept
                    </button>

                    <button
                      type="button"
                      className="secondary-button"
                      onClick={() => handleReject(invitation)}
                    >
                      Reject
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