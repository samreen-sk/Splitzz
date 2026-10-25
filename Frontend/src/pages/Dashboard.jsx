import { useEffect, useState } from "react";
import api from "../services/api";

import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

function formatCurrency(amount = 0) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

function Dashboard() {
  const {
    currentUser,
    users,
    rooms,
    expenses,
    invitations,
    settlements,
  } = useApp();

  const [apiRooms, setApiRooms] = useState([]);
  const [roomsLoading, setRoomsLoading] = useState(true);
  const [roomsError, setRoomsError] = useState("");

  const [apiInvitations, setApiInvitations] = useState([]);
  const [invitationsLoading, setInvitationsLoading] = useState(true);

  const [apiExpenses, setApiExpenses] = useState([]);
  const [roomMemberCounts, setRoomMemberCounts] = useState({});
  const [dashboardDataLoading, setDashboardDataLoading] = useState(true);
  const [dashboardDataError, setDashboardDataError] = useState("");

  const [apiSettlements, setApiSettlements] = useState([]);
  const [settlementsLoading, setSettlementsLoading] = useState(true);
  const [settlementsError, setSettlementsError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchRooms() {
      try {
        const response = await api.get("/rooms");

        if (!cancelled) {
          const fetchedRooms = response.data.data.rooms.map((room) => ({
            ...room,
            id: String(room._id),
          }));

          setApiRooms(fetchedRooms);
        }
      } catch (error) {
        if (!cancelled) {
          setRoomsError(
            error.response?.data?.message ||
              "Failed to load rooms. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setRoomsLoading(false);
        }
      }
    }

    fetchRooms();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
  let cancelled = false;

  async function fetchInvitations() {
    try {
      const response = await api.get("/rooms/invitations");

      if (!cancelled) {
        setApiInvitations(
          response.data.data.invitations || []
        );
      }
    } catch (error) {
      console.error(
        "Failed to fetch invitations:",
        error.response?.data || error.message
      );
    } finally {
      if (!cancelled) {
        setInvitationsLoading(false);
      }
    }
  }

  fetchInvitations();

  return () => {
    cancelled = true;
  };
}, []);


useEffect(() => {
  if (roomsLoading) return;

  let cancelled = false;

  async function fetchDashboardRoomData() {
    try {
      setDashboardDataLoading(true);
      setDashboardDataError("");

      const results = await Promise.all(
        apiRooms.map(async (room) => {
          const [expenseResponse, memberResponse] =
            await Promise.all([
              api.get(`/rooms/${room.id}/expenses`),
              api.get(`/rooms/${room.id}/members`),
            ]);

          return {
            roomId: room.id,
            expenses: (
              expenseResponse.data.data.expenses || []
            ).map((expense) => ({
              ...expense,
              roomId: room.id,
            })),
            memberCount: (
              memberResponse.data.data.members || []
            ).length,
          };
        })
      );

      if (cancelled) return;

      setApiExpenses(
        results.flatMap((result) => result.expenses)
      );

      setRoomMemberCounts(
        Object.fromEntries(
          results.map((result) => [
            result.roomId,
            result.memberCount,
          ])
        )
      );
    } catch (error) {
      if (!cancelled) {
        setDashboardDataError(
          error.response?.data?.message ||
            "Failed to load dashboard room data."
        );
      }
    } finally {
      if (!cancelled) {
        setDashboardDataLoading(false);
      }
    }
  }

  fetchDashboardRoomData();

  return () => {
    cancelled = true;
  };
}, [apiRooms, roomsLoading]);


useEffect(() => {
  if (roomsLoading) return;

  let cancelled = false;

  async function fetchSettlements() {
    try {
      setSettlementsLoading(true);
      setSettlementsError("");

      const results = await Promise.all(
        apiRooms.map(async (room) => {
          const response = await api.get(
            `/rooms/${room.id}/settlements`
          );

          return (response.data.data.settlements || []).map(
            (settlement) => ({
              ...settlement,
              roomId: room.id,
              fromId: String(
                settlement.from?._id || settlement.from
              ),
              toId: String(
                settlement.to?._id || settlement.to
              ),
            })
          );
        })
      );

      if (!cancelled) {
        setApiSettlements(results.flat());
      }
    } catch (error) {
      if (!cancelled) {
        setSettlementsError(
          error.response?.data?.message ||
            "Failed to load dashboard settlements."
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
}, [apiRooms, roomsLoading]);


  const activeRooms = apiRooms.filter(
  (room) =>
    room.status === "ACTIVE" 
);

  const activeRoomIds = new Set(
    activeRooms.map((room) => room.id)
  );

  const activeExpenses = apiExpenses.filter(
  (expense) =>
    activeRoomIds.has(String(expense.roomId))
);

  const totalExpenses = activeExpenses.reduce(
    (total, expense) => total + (Number(expense.amount) || 0),
    0
  );

  const pendingInvitations = apiInvitations.filter(
    (invitation) =>
      invitation.status === "PENDING" 
  );

  const activeSettlements = apiSettlements.filter(
  (settlement) =>
    activeRoomIds.has(String(settlement.roomId)) &&
    settlement.status !== "COMPLETED" &&
    settlement.status !== "REJECTED"
);

const moneyOwedToYou = activeSettlements
  .filter(
    (settlement) => settlement.toId === String(currentUser?.id)
  )
  .reduce(
    (total, settlement) =>
      total + (Number(settlement.amount) || 0),
    0
  );

const moneyYouOwe = activeSettlements
  .filter(
    (settlement) => settlement.fromId === String(currentUser?.id)
  )
  .reduce(
    (total, settlement) =>
      total + (Number(settlement.amount) || 0),
    0
  );

  const recentExpenses = [...activeExpenses]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) -
        new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  function getRoomName(roomId) {
    return rooms.find((room) => room.id === roomId)?.name
      || "Unknown room";
  }

  function getUserName(userId) {
    return users.find((user) => user.id === userId)?.name
      || "Unknown user";
  }

  

  return (
    <div className="dashboard">
    <section className="dashboard-welcome">
    <div>
      <p className="eyebrow">YOUR WORKSPACE</p>
      <h1>Welcome back, {currentUser?.name || "User"}!</h1>
      <p className="muted">
        Here's an overview of your shared expenses.
      </p>
    </div>

    <div className="welcome-actions">
      <Link to="/invitations" className="secondary-button">
        Invitations ({invitationsLoading ? "..." : pendingInvitations.length})
    </Link>

      <Link to="/rooms/new" className="primary-button">
        + Create room
      </Link>
    </div>
  </section>

      <section className="dashboard-stats">
        <article className="stat-card">
          <p>Active rooms</p>
          <h2>{activeRooms.length}</h2>
          <span>Your ongoing groups</span>
        </article>

        <article className="stat-card">
          <p>Total expenses</p>
          <h2>{formatCurrency(totalExpenses)}</h2>
          <span>Across active rooms</span>
        </article>

        <article className="stat-card">
          <p>You are owed</p>
          <h2>{formatCurrency(moneyOwedToYou)}</h2>
          <span>Outstanding settlements</span>
        </article>

        <article className="stat-card">
          <p>You owe</p>
          <h2>{formatCurrency(moneyYouOwe)}</h2>
          <span>Outstanding settlements</span>
        </article>
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Your rooms</h2>
            <p className="muted">
              Open a room to view its expenses and members.
            </p>
          </div>

          <span className="count-badge">
            {activeRooms.length} active
          </span>
        </div>

        { roomsLoading ? (
        <div className="empty-state">
          <p>Loading your rooms...</p>
        </div>
      ) : roomsError ? (
        <div className="empty-state">
          <p>{roomsError}</p>
          <button
            className="secondary-button"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      ) :activeRooms.length === 0 ? (
          <div className="empty-state">
            <h3>No active rooms yet</h3>
            <p>
              Create a room to start sharing expenses with friends.
            </p>
            <p className="muted">
              Room creation will be implemented in Phase 5.
            </p>
          </div>
        ) : (
          <div className="room-grid">
            {activeRooms.map((room) => {
              const roomExpenses = activeExpenses.filter(
                (expense) => expense.roomId === room.id
              );

              const roomTotal = roomExpenses.reduce(
                (total, expense) =>
                  total + (Number(expense.amount) || 0),
                0
              );

              return (
                <article className="room-card" key={room.id}>
                  <div className="room-card-top">
                    <div className="room-icon">
                      {room.name?.charAt(0)?.toUpperCase() || "R"}
                    </div>
                    <span className="status-badge">Active</span>
                  </div>

                  <h3>{room.name}</h3>
                  <p className="muted">
                    {room.description || "No description"}
                  </p>

                  <div className="room-meta">
                    <span>
                      {dashboardDataLoading
                          ? "Loading members..."
                          : `${roomMemberCounts[room.id] ?? 0} members`}
                    </span>
                    <span>
                      {roomExpenses.length} expenses
                    </span>
                  </div>

                  <div className="room-card-total">
                    <span>Total expenses</span>
                    <strong>{formatCurrency(roomTotal)}</strong>
                  </div>

                  <div className="room-card-actions">
                    <Link
                      to={`/rooms/${room.id}`}
                      className="primary-button"
                    >
                      Open room
                    </Link>

                    <Link
                      to={`/rooms/${room.id}/expense`}
                      className="text-button"
                    >
                      Add expense
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>Recent expenses</h2>
            <p className="muted">
              The latest expenses across your active rooms.
            </p>
          </div>
        </div>

        {recentExpenses.length === 0 ? (
          <div className="empty-state">
            <h3>No expenses yet</h3>
            <p>
              Expenses you add to your rooms will appear here.
            </p>
          </div>
        ) : (
          <div className="expense-list">
            {recentExpenses.map((expense) => (
              <article className="expense-row" key={expense._id}>
                <div className="expense-icon">₹</div>

                <div className="expense-description">
                  <strong>
                    {expense.expenseName || "Expense"}
                  </strong>
                  <span className="muted">
                    {apiRooms.find(
                      (room) => room.id === String(expense.roomId)
                    )?.name || "Unknown room"}
                    {" · "}
                    Paid by {expense.paidBy?.name || "Unknown user"}
                  </span>
                </div>

                <div className="expense-amount">
                  {formatCurrency(expense.amount)}
                  <span className="muted">
                    {expense.createdAt
                      ? new Date(expense.createdAt)
                          .toLocaleDateString("en-IN")
                      : ""}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
