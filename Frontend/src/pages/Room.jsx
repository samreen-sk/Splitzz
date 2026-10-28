  import ExpenseCard from "../components/ExpenseCard";
  import BalanceSummary from "../components/BalanceSummary";
  import { useEffect, useState } from "react";
  import api from "../services/api";
  import { Link, useNavigate, useParams } from "react-router-dom";
  import { useApp } from "../context/AppContext";
  import Toast from "../components/common/Toast";


  function formatCurrency(amount = 0) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
  }

  function Room() {
    const { roomId } = useParams();
    const navigate = useNavigate();

    const {
      currentUser,
    } = useApp();

    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [roomError, setRoomError] = useState("");

    const [inviteEmail, setInviteEmail] = useState("");
    const [inviteError, setInviteError] = useState("");
    const [inviteSuccess, setInviteSuccess] = useState("");

    
    const [roomMembers, setRoomMembers] = useState([]);
    const [membersLoading, setMembersLoading] = useState(true);
    const [membersError, setMembersError] = useState("");

    const [endingRoom, setEndingRoom] = useState(false);
    const [endRoomError, setEndRoomError] = useState("");
    const [endRoomSuccess, setEndRoomSuccess] = useState("");

    const [roomInvitations, setRoomInvitations] = useState([]);
    const [invitationsLoading, setInvitationsLoading] = useState(true);
    const [invitationsError, setInvitationsError] = useState("");
    const [inviting, setInviting] = useState(false);

    const [roomExpenses, setRoomExpenses] = useState([]);
    const [expensesLoading, setExpensesLoading] = useState(true);
    const [expensesError, setExpensesError] = useState("");

    const [roomBalances, setRoomBalances] = useState([]);
    const [balancesLoading, setBalancesLoading] = useState(true);
    const [balancesError, setBalancesError] = useState("");

    const [roomSettlements, setRoomSettlements] = useState([]);
    const [settlementsLoading, setSettlementsLoading] = useState(true);
    const [settlementsError, setSettlementsError] = useState("");


    useEffect(() => {
    let cancelled = false;

    async function fetchRoom() {
      try {
        setLoading(true);
        setRoomError("");

        const response = await api.get(`/rooms/${roomId}`);
        const fetchedRoom = response.data.data.room;

        if (!cancelled) {
          setRoom({
            ...fetchedRoom,
            id: String(fetchedRoom._id),
            createdBy:
              typeof fetchedRoom.createdBy === "object"
                ? String(fetchedRoom.createdBy._id)
                : String(fetchedRoom.createdBy),
          });
        }
      } catch (error) {
        if (!cancelled) {
          setRoomError(
            error.response?.data?.message ||
              "Failed to load room. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchRoom();

    return () => {
      cancelled = true;
    };
  }, [roomId]);

  useEffect(() => {
  let cancelled = false;

  async function fetchRoomInvitations() {
    try {
      setInvitationsLoading(true);
      setInvitationsError("");

      const response = await api.get(
        `/rooms/${roomId}/invitations`
      );

      if (!cancelled) {
        setRoomInvitations(
          response.data.data.invitations || []
        );
      }
    } catch (error) {
      if (!cancelled) {
        setInvitationsError(
          error.response?.data?.message ||
            "Failed to load room invitations."
        );
      }
    } finally {
      if (!cancelled) {
        setInvitationsLoading(false);
      }
    }
  }

  fetchRoomInvitations();

  return () => {
    cancelled = true;
  };
}, [roomId]);

useEffect(() => {
  let cancelled = false;

  async function fetchRoomMembers() {
    try {
      setMembersLoading(true);
      setMembersError("");

      const response = await api.get(
        `/rooms/${roomId}/members`
      );

      if (!cancelled) {
        setRoomMembers(response.data.data.members || []);
      }
    } catch (error) {
      if (!cancelled) {
        setMembersError(
          error.response?.data?.message ||
            "Failed to load room members."
        );
      }
    } finally {
      if (!cancelled) {
        setMembersLoading(false);
      }
    }
  }

  fetchRoomMembers();

  return () => {
    cancelled = true;
  };
}, [roomId]);


useEffect(() => {
  let cancelled = false;

  async function fetchRoomExpenses() {
    try {
      setExpensesLoading(true);
      setExpensesError("");

      const response = await api.get(
        `/rooms/${roomId}/expenses`
      );

      if (!cancelled) {
        setRoomExpenses(
          response.data.data.expenses || []
        );
      }
    } catch (error) {
      if (!cancelled) {
        setExpensesError(
          error.response?.data?.message ||
            "Failed to load room expenses."
        );
      }
    } finally {
      if (!cancelled) {
        setExpensesLoading(false);
      }
    }
  }

  fetchRoomExpenses();

  return () => {
    cancelled = true;
  };
}, [roomId]);


useEffect(() => {
  let cancelled = false;

  async function fetchBalances() {
    try {
      setBalancesLoading(true);
      setBalancesError("");

      const response = await api.get(
        `/rooms/${roomId}/balances`
      );

      if (!cancelled) {
        setRoomBalances(response.data.data.balances || []);
      }
    } catch (error) {
      if (!cancelled) {
        setBalancesError(
          error.response?.data?.message ||
            "Failed to load room balances."
        );
      }
    } finally {
      if (!cancelled) setBalancesLoading(false);
    }
  }

  fetchBalances();

  return () => {
    cancelled = true;
  };
}, [roomId]);

useEffect(() => {
  let cancelled = false;

  async function fetchSettlements() {
    try {
      setSettlementsLoading(true);
      setSettlementsError("");

      const response = await api.get(
        `/rooms/${roomId}/settlements`
      );

      if (!cancelled) {
        setRoomSettlements(
          response.data.data.settlements || []
        );
      }
    } catch (error) {
      if (!cancelled) {
        setSettlementsError(
          error.response?.data?.message ||
            "Failed to load settlements."
        );
      }
    } finally {
      if (!cancelled) {
        setSettlementsLoading(false);
      }
    }
  }

  fetchSettlements();

  return () => {
    cancelled = true;
  };
}, [roomId]);


    if (loading) {
      return (
        <div className="empty-state">
          <p>Loading room...</p>
        </div>
      );
    }

    if (roomError) {
      return (
        <div className="empty-state">
          <h2>Unable to load room</h2>
          <p>{roomError}</p>

          <Link to="/dashboard" className="primary-button">
            Back to Dashboard
          </Link>
        </div>
      );
    }

    // Handle an invalid room URL.
    if (!room) {
      return (
        <div className="empty-state">
          <h2>Room not found</h2>
          <p>This room may not exist or may have been removed.</p>
          <Link to="/dashboard" className="primary-button">
            Back to Dashboard
          </Link>
        </div>
      );
    }


    const isOwner = room.createdBy === currentUser?.id;
    const isActive = room.status === "ACTIVE";


    
const roomUsers = roomMembers.map((member) => {
  const user = member.userId;

  return {
    id: String(
      user?._id || user?.id || member.userId || member._id
    ),
    name: user?.name || member.email || "Unknown member",
    email: user?.email || member.email || "",
    role: member.role,
  };
});


    const totalExpenses = roomExpenses.reduce(
      (total, expense) => total + (Number(expense.amount) || 0),
      0
    );

    const unsettledCount = roomSettlements.filter(
      (settlement) => settlement.status !== "COMPLETED"
    ).length;


async function handleEndRoom() {
  if (!isOwner || !isActive || endingRoom) {
    return;
  }

  const confirmed = window.confirm(
    `Are you sure you want to end "${room.name}"?`
  );

  if (!confirmed) {
    return;
  }

  try {
    setEndingRoom(true);
    setEndRoomError("");
    setEndRoomSuccess("");

    const response = await api.patch(
      `/rooms/${room.id}/end`
    );

    const endedRoom = response.data.data.room;

    setRoom((previousRoom) => ({
      ...previousRoom,
      ...endedRoom,
      id: String(endedRoom._id || endedRoom.id),
      createdBy:
        typeof endedRoom.createdBy === "object"
          ? String(
              endedRoom.createdBy._id ||
                endedRoom.createdBy.id
            )
          : String(endedRoom.createdBy),
    }));

    setEndRoomSuccess(
      response.data.message || "Room ended successfully."
    );
  } catch (error) {
    setEndRoomError(
      error.response?.data?.message ||
        "Failed to end the room. Please try again."
    );
  } finally {
    setEndingRoom(false);
  }
}


async function handleInvite(event) {
  event.preventDefault();

  if (!isOwner || !isActive || inviting) return;

  const email = inviteEmail.trim().toLowerCase();

  if (!email) {
    setInviteError("Please enter an email address.");
    return;
  }

  try {
    setInviting(true);
    setInviteError("");
    setInviteSuccess("");

    const response = await api.post(
      `/rooms/${roomId}/members`,
      { email }
    );

    setInviteSuccess(
      response.data.message || "Invitation created successfully."
    );

    setInviteEmail("");

    // Reload the persisted invitation list.
    const invitationsResponse = await api.get(
      `/rooms/${roomId}/invitations`
    );

    setRoomInvitations(
      invitationsResponse.data.data.invitations || []
    );
  } catch (error) {
    setInviteError(
      error.response?.data?.message ||
        "Failed to create invitation."
    );
  } finally {
    setInviting(false);
  }
}  


    return (
      <div className="page-container">
        <div className="room-detail-header">
          <div>
            <Link to="/dashboard" className="back-link">
              ← Back to Dashboard
            </Link>

            <div className="room-title-row">
              <div className="room-icon room-icon-large">
                {room.name?.charAt(0)?.toUpperCase() || "R"}
              </div>

              <div>
                <div className="room-status-line">
                  <span
                    className={
                      isActive ? "status-badge" : "ended-status-badge"
                    }
                  >
                    {isActive ? "Active" : "Ended"}
                  </span>

                  {isOwner && (
                    <span className="owner-badge">Room owner</span>
                  )}
                </div>

                <h1>{room.name}</h1>
                <p className="muted">
                  {room.description || "No description provided."}
                </p>
              </div>
            </div>
          </div>

          
          {isOwner && isActive && (
            <button
              type="button"
              className="danger-button"
              onClick={handleEndRoom}
              disabled={endingRoom}
            >
              {endingRoom ? "Ending room..." : "End room"}
            </button>
          )}

        </div>
        
        {endRoomError && (
          <Toast
            type="error"
            message={endRoomError}
            onClose={() => setEndRoomError("")}
          />
        )}

        {endRoomSuccess && (
          <p className="invite-success" role="status">
            {endRoomSuccess}
          </p>
        )}


        <section className="room-detail-stats">
          <article className="stat-card">
            <p>Total expenses</p>
            <h2>{formatCurrency(totalExpenses)}</h2>
          </article>

          <article className="stat-card">
            <p>Members</p>
            <h2>{roomUsers.length}</h2>
          </article>

          <article className="stat-card">
            <p>Expenses</p>
            <h2>{roomExpenses.length}</h2>
          </article>

        <article className="stat-card">
            <p>Pending settlements</p>
            <h2>
                {settlementsLoading
                    ? "Loading..."
                    : settlementsError
                        ? "Unavailable"
                        : unsettledCount}
            </h2>
        </article>

        </section>

        <section className="dashboard-section">
          <div className="section-heading">
            <div>
              <h2>Members</h2>
              <p className="muted">
                People participating in this room.
              </p>
            </div>
          </div>
          {isOwner && isActive && (
    <form className="invite-form" onSubmit={handleInvite}>
      <label htmlFor="inviteEmail">Invite by email</label>

      <div className="invite-form-row">
        <input
          id="inviteEmail"
          type="email"
          placeholder="friend@example.com"
          value={inviteEmail}
          onChange={(event) => {
            setInviteEmail(event.target.value);
            setInviteError("");
            setInviteSuccess("");
          }}
          required
        />

            <button
              type="submit"
              className="primary-button"
              disabled={inviting}
            >
              {inviting ? "Sending..." : "Send invitation"}
          </button>
        </div>

      {inviteError && <p className="form-error">{inviteError}</p>}
      {inviteSuccess && (
        <p className="invite-success">{inviteSuccess}</p>
      )}
    </form>
  )}
{/* Invitations sent for this room */}

{isOwner && (
  <div className="room-invitations">
    <h3>Room invitations</h3>

    {invitationsLoading ? (
      <p className="muted">Loading invitations...</p>
    ) : invitationsError ? (
      <p className="form-error">{invitationsError}</p>
    ) : roomInvitations.length === 0 ? (
      <p className="muted">No invitations sent yet.</p>
    ) : (
      roomInvitations.map((invitation) => (
        <div
          className="room-invitation-row"
          key={invitation._id}
        >
          <div className="room-invitation-info">
            <strong>{invitation.email}</strong>
            <span className="muted">
              Invited on{" "}
              {invitation.createdAt
                ? new Date(
                    invitation.createdAt
                  ).toLocaleDateString("en-IN")
                : "—"}
            </span>
          </div>

          <span
            className={`invitation-status ${invitation.status.toLowerCase()}`}
          >
            {invitation.status}
          </span>
        </div>
      ))
    )}
  </div>
)}
      
{membersLoading ? (
  <p className="muted">Loading members...</p>
) : membersError ? (
  <div className="empty-state">
    <p>{membersError}</p>
    <button
      type="button"
      className="secondary-button"
      onClick={() => {
        setMembersError("");
        setMembersLoading(true);

        api
          .get(`/rooms/${roomId}/members`)
          .then((response) => {
            setRoomMembers(response.data.data.members || []);
          })
          .catch((error) => {
            setMembersError(
              error.response?.data?.message ||
                "Failed to load room members."
            );
          })
          .finally(() => setMembersLoading(false));
      }}
    >
      Retry
    </button>
  </div>
) : roomUsers.length === 0 ? (
  <p className="muted">No joined members found.</p>
) : (
  <div className="member-list">
    {roomUsers.map((user) => (
      <article className="member-row" key={user.id}>
        <div className="member-avatar">
          {user.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="member-info">
          <strong>
            {user.name}
            {user.id === currentUser?.id ? " (You)" : ""}
          </strong>
          <span className="muted">{user.email}</span>
        </div>

        {user.role === "OWNER" && (
          <span className="owner-badge">Owner</span>
        )}
      </article>
    ))}
  </div>
)}

        </section>
         <BalanceSummary
          balances={roomBalances}
          loading={balancesLoading}
          error={balancesError}
        />

        <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Room expenses</h2>
            <p className="muted">
              All expenses recorded in this room.
            </p>
          </div>

          {isActive && (
            <Link
              to={`/rooms/${room.id}/expense`}
              className="primary-button"
            >
              + Add expense
            </Link>
          )}
        </div>

        
      {expensesLoading ? (
        <p className="muted">Loading expenses...</p>
      ) : expensesError ? (
        <p className="form-error" role="alert">
          {expensesError}
        </p>
      ) : roomExpenses.length === 0 ? (
        <div className="empty-state">
          <h3>No expenses yet</h3>
          <p>
            Add the first expense to start tracking shared spending.
          </p>
        </div>
      ) : (
        <div className="expense-list">
          {roomExpenses.map((expense) => (
            <ExpenseCard
              key={expense._id}
              expense={expense}
              users={roomUsers}
              currentUser={currentUser}
            />
          ))}
        </div>
      )}

      </section>

        <section className="room-footer-actions">
          <Link
            to={`/rooms/${room.id}/settlements`}
            className="secondary-button"
          >
            View settlements
          </Link>

          {!isActive && (
            <p className="muted">
              This room has ended. You can still view its details.
            </p>
          )}
        </section>
      </div>
    );
}

  export default Room;