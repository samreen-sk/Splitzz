    import {
  createContext,
  useContext,
  useEffect,
  useReducer,
} from "react";

import api from "../services/api";
import { initialData } from "../mock/initialData";

const AppContext = createContext(null);

function appReducer(state, action) {
  switch (action.type) {
    case "CREATE_ROOM":
      return {
        ...state,
        rooms: [action.payload, ...state.rooms],
      };

    case "END_ROOM":
      return {
        ...state,
        rooms: state.rooms.map((room) =>
          room.id === action.payload
            ? {
                ...room,
                status: "ENDED",
                endedAt: new Date().toISOString(),
              }
            : room
        ),
      };

    case "ADD_INVITATION":
      return {
        ...state,
        invitations: [action.payload, ...state.invitations],
      };

    case "UPDATE_INVITATION":
      return {
        ...state,
        invitations: state.invitations.map((invitation) =>
          invitation.id === action.payload.id
            ? { ...invitation, ...action.payload.updates }
            : invitation
        ),
      };

    case "ADD_MEMBER":
      return {
        ...state,
        rooms: state.rooms.map((room) =>
          room.id === action.payload.roomId &&
          !room.memberIds.includes(action.payload.userId)
            ? {
                ...room,
                memberIds: [...room.memberIds, action.payload.userId],
              }
            : room
        ),
      };

    case "ADD_EXPENSE":
      return {
        ...state,
        expenses: [action.payload, ...state.expenses],
      };

    case "ADD_SETTLEMENT":
      return {
        ...state,
        settlements: [action.payload, ...state.settlements],
      };

    case "UPDATE_SETTLEMENT":
      return {
        ...state,
        settlements: state.settlements.map((settlement) =>
          settlement.id === action.payload.id
            ? { ...settlement, ...action.payload.updates }
            : settlement
        ),
      };

    case "SET_CURRENT_USER":
      return {
        ...state,
        currentUser: action.payload,
      };

      
    case "REGISTER_USER":
    return {
        ...state,
        users: [...state.users, action.payload],
        currentUser: {
        id: action.payload.id,
        name: action.payload.name,
        email: action.payload.email,
        },
    };

    case "LOGOUT":
    return {
        ...state,
        currentUser: null,
    };

    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialData);

  function createRoom(roomData) {
    const room = {
      id: crypto.randomUUID(),
      ...roomData,
      createdBy: state.currentUser.id,
      memberIds: [state.currentUser.id],
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
    };

    dispatch({ type: "CREATE_ROOM", payload: room });
    return room;
  }

  function endRoom(roomId) {
    dispatch({ type: "END_ROOM", payload: roomId });
  }

  function addInvitation(invitationData) {
    const invitation = {
      id: crypto.randomUUID(),
      status: "PENDING",
      createdAt: new Date().toISOString(),
      ...invitationData,
    };

    dispatch({ type: "ADD_INVITATION", payload: invitation });
    return invitation;
  }

  function updateInvitation(invitationId, updates) {
    dispatch({
      type: "UPDATE_INVITATION",
      payload: { id: invitationId, updates },
    });
  }

  function addMember(roomId, userId) {
    dispatch({
      type: "ADD_MEMBER",
      payload: { roomId, userId },
    });
  }

  function addExpense(expenseData) {
    const expense = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      ...expenseData,
    };

    dispatch({ type: "ADD_EXPENSE", payload: expense });
    return expense;
  }

  function addSettlement(settlementData) {
    const settlement = {
      id: crypto.randomUUID(),
      status: "PENDING",
      createdAt: new Date().toISOString(),
      ...settlementData,
    };

    dispatch({ type: "ADD_SETTLEMENT", payload: settlement });
    return settlement;
  }

  function updateSettlement(settlementId, updates) {
    dispatch({
      type: "UPDATE_SETTLEMENT",
      payload: { id: settlementId, updates },
    });
  }

  function setCurrentUser(user) {
    dispatch({ type: "SET_CURRENT_USER", payload: user });
  }

  
    function loginUser(email, password) {
    const normalizedEmail = email.trim().toLowerCase();

    const user = state.users.find(
        (item) =>
        item.email.toLowerCase() === normalizedEmail &&
        item.password === password
    );

    if (!user) {
        return {
        success: false,
        message: "Invalid email or password.",
        };
    }

    dispatch({
        type: "SET_CURRENT_USER",
        payload: {
        id: user.id,
        name: user.name,
        email: user.email,
        },
    });

    return { success: true };
    }

    function registerUser({ name, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();

    const exists = state.users.some(
        (user) => user.email.toLowerCase() === normalizedEmail
    );

    if (exists) {
        return {
        success: false,
        message: "An account with this email already exists.",
        };
    }

    const user = {
        id: crypto.randomUUID(),
        name: name.trim(),
        email: normalizedEmail,
        password,
    };

    dispatch({ type: "REGISTER_USER", payload: user });

    return { success: true };
    }

    function logoutUser() {
    dispatch({ type: "LOGOUT" });
    }


  const value = {
    state,
    currentUser: state.currentUser,
    users: state.users,
    rooms: state.rooms,
    invitations: state.invitations,
    expenses: state.expenses,
    settlements: state.settlements,
    createRoom,
    endRoom,
    addInvitation,
    updateInvitation,
    addMember,
    addExpense,
    addSettlement,
    updateSettlement,
    setCurrentUser,
    loginUser,
    registerUser,
    logoutUser,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }

  return context;
}