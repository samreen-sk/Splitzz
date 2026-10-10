
export const initialData = {
  currentUser: null,

  users: [
    {
      id: "user-1",
      name: "Sam",
      email: "sam@example.com",
      password: "Demo123!",
    },
    {
      id: "user-2",
      name: "Alex",
      email: "alex@example.com",
      password: "Demo123!",
    },
  ],

  rooms: [
    {
      id: "room-1",
      name: "Goa Trip",
      description: "Weekend trip with friends",
      createdBy: "user-1",
      memberIds: ["user-1", "user-2"],
      status: "ACTIVE",
      createdAt: "2026-10-01",
    },
  ],

  invitations: [],
  expenses: [],
  settlements: [],
};
