
import { Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";
import { ProtectedRoute, PublicRoute } from "./components/ProtectedRoute";

import Login from "./pages/Login";
import AccountSettings from "./pages/AccountSettings";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Room from "./pages/Room";
import AddExpense from "./pages/AddExpense";
import Settlements from "./pages/Settlements";
import Invitations from "./pages/Invitations";
import CreateRoom from "./pages/CreateRoom";
import RoomHistory from "./pages/RoomHistory";
import VerifyOTP from "./pages/VerifyOTP";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

function NotFound() {
  return (
    <div className="not-found">
      <h1>404 - Page Not Found</h1>
      <p>The page you're looking for doesn't exist.</p>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
    </Route>
    <Route
      path="/reset-password/:token"
      element={<ResetPassword />}
    />
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/account-settings" element={<AccountSettings />} />
          <Route path="/rooms/new" element={<CreateRoom />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/rooms/:roomId" element={<Room />} />
          <Route path="/rooms/:roomId/expense" element={<AddExpense />} />
          <Route path="/rooms/:roomId/settlements" element={<Settlements />} />
          <Route path="/invitations" element={<Invitations />} />
          <Route path="/history" element={<RoomHistory />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
