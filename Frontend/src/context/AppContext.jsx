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
  useEffect(() => {
  let cancelled = false;

  async function restoreSession() {
    const token = localStorage.getItem("splitzy_token");

    if (!token) return;

    try {
      const response = await api.get("/users/me");

      if (cancelled) return;

      const user = response.data.data.user;

      dispatch({
        type: "SET_CURRENT_USER",
        payload: {
          id: String(user.id || user._id),
          name: user.name,
          email: user.email,
        },
      });
    } catch (error) {
      if (!cancelled) {
        localStorage.removeItem("splitzy_token");
        dispatch({ type: "SET_CURRENT_USER", payload: null });
      }
    }
  }

  restoreSession();

  return () => {
    cancelled = true;
  };
}, []);

  function setCurrentUser(user) {
    dispatch({ type: "SET_CURRENT_USER", payload: user });
  }

  
    
async function loginUser(email, password) {
  try {
    const response = await api.post("/users/login", {
      email: email.trim().toLowerCase(),
      password,
    });

    const { user, token } = response.data.data;

    localStorage.setItem("splitzy_token", token);

    dispatch({
      type: "SET_CURRENT_USER",
      payload: {
        id: String(user.id || user._id),
        name: user.name,
        email: user.email,
      },
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      message:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Login failed. Please try again.",
    };
  }
}

async function registerUser({ name, email, password }) {
  try {
    const response = await api.post("/users/register", {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    });

    const { user, token } = response.data.data;

    localStorage.setItem("splitzy_token", token);

    dispatch({
      type: "SET_CURRENT_USER",
      payload: {
        id: String(user.id || user._id),
        name: user.name,
        email: user.email,
      },
    });

    return { success: true };
  } catch (error) {
    return {
      success: false,
      message:
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Registration failed. Please try again.",
    };
  }
}

function logoutUser() {
  localStorage.removeItem("splitzy_token");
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