import { useState } from "react";
import { useApp } from "../context/AppContext";
import api from "../services/api";

function AccountSettings() {
  const { currentUser, setCurrentUser } = useApp();

  const isGoogleOnly = currentUser?.authProvider === "GOOGLE";

  const [form, setForm] = useState({
    currentPassword: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });

    setError("");
    setMessage("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      if (isGoogleOnly) {
        await api.patch("/users/set-password", {
          password: form.password,
          confirmPassword: form.confirmPassword,
        });
      } else {
        await api.patch("/users/change-password", {
          currentPassword: form.currentPassword,
          newPassword: form.password,
          confirmPassword: form.confirmPassword,
        });
      }

      setMessage(
        isGoogleOnly
          ? "Splitzy password created successfully!"
          : "Password changed successfully!"
      );

      setForm({
        currentPassword: "",
        password: "",
        confirmPassword: "",
      });

      // Update local provider state after setting first password
      if (isGoogleOnly) {
        setCurrentUser({
            ...currentUser,
            authProvider: "BOTH",
        });
        }
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to update password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Account Settings</h1>

        <p>
          {isGoogleOnly
            ? "Create a Splitzy password to also login using your email."
            : "Update your Splitzy password."}
        </p>

        {!isGoogleOnly && (
          <>
            <label htmlFor="currentPassword">Current password</label>
            <input
              id="currentPassword"
              name="currentPassword"
              type="password"
              value={form.currentPassword}
              onChange={handleChange}
              required
            />
          </>
        )}

        <label htmlFor="password">
          {isGoogleOnly ? "Create password" : "New password"}
        </label>

        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          minLength={8}
          autoComplete="new-password"
          required
        />

        <label htmlFor="confirmPassword">Confirm password</label>

        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          required
        />

        {error && (
          <p className="form-error" role="alert">{error}</p>
        )}

        {message && (
          <p role="status">{message}</p>
        )}

        <button
          type="submit"
          className="auth-button"
          disabled={loading}
        >
          {loading
            ? "Saving..."
            : isGoogleOnly
              ? "Set Password"
              : "Change Password"}
        </button>
      </form>
    </div>
  );
}

export default AccountSettings;