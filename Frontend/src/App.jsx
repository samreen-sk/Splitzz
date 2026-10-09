
import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Room from "./pages/Room";
import AddExpense from "./pages/AddExpense";
import Settlements from "./pages/Settlements";
import Invitations from "./pages/Invitations";
import RoomHistory from "./pages/RoomHistory";

function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you're looking for doesn't exist.</p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      {/* Main application layout */}
      <Route element={<Layout />}>
        <Route
          path="/"
          element={<Navigate to="/dashboard" replace />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/rooms/:roomId"
          element={<Room />}
        />

        <Route
          path="/rooms/:roomId/expense"
          element={<AddExpense />}
        />

        <Route
          path="/rooms/:roomId/settlements"
          element={<Settlements />}
        />

        <Route
          path="/invitations"
          element={<Invitations />}
        />

        <Route
          path="/history"
          element={<RoomHistory />}
        />
      </Route>

      {/* Authentication pages without the main layout */}
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* Unknown routes */}
      <Route
        path="*"
        element={<NotFound />}
      />
    </Routes>
  );
}

export default App;
