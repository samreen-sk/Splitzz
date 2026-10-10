
export const initialData = {
  currentUser: {
    id: "user-1",
    name: "Sam",
    email: "sam@example.com",
  },

  users: [
    {
      id: "user-1",
      name: "Sam",
      email: "sam@example.com",
    },
    {
      id: "user-2",
      name: "Alex",
      email: "alex@example.com",
    },
    {
      id: "user-3",
      name: "Priya",
      email: "priya@example.com",
    },
  ],

  rooms: [
    {
      id: "room-1",
      name: "Goa Trip",
      description: "Weekend trip with friends",
      createdBy: "user-1",
      memberIds: ["user-1", "user-2", "user-3"],
      status: "ACTIVE",
      createdAt: "2026-10-01",
    },
  ],

  invitations: [],
  expenses: [],
  settlements: [],
};
