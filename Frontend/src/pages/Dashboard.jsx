import { useApp } from "../context/AppContext";

function Dashboard() {
  const { rooms, currentUser } = useApp();

  const activeRooms = rooms.filter(
    (room) => room.status === "ACTIVE"
  );

  return (
    <section>
      <h1>Welcome, {currentUser.name}</h1>

      <p>Active rooms: {activeRooms.length}</p>

      {activeRooms.map((room) => (
        <article key={room.id}>
          <h3>{room.name}</h3>
          <p>{room.description}</p>
          <p>Members: {room.memberIds.length}</p>
        </article>
      ))}
    </section>
  );
}

export default Dashboard;