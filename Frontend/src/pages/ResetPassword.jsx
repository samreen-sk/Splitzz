import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";

function ResetPassword() {
  const { token } = useParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      await api.post(`/users/reset-password/${token}`, {
        password,
      });

      setSuccess(true);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Password reset failed. The link may have expired."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Reset password</h1>

        {success ? (
          <>
            <p>Your password has been reset successfully.</p>
            <Link to="/login" className="auth-button">
              Go to login
            </Link>
          </>
        ) : (
          <>
            <label htmlFor="password">New password</label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />

            <label htmlFor="confirmPassword">Confirm password</label>

            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              required
            />

            {error && <p className="form-error">{error}</p>}

            <button
              type="submit"
              className="auth-button"
              disabled={loading}
            >
              {loading ? "Resetting..." : "Reset password"}
            </button>
          </>
        )}
      </form>
    </div>
  );
}

export default ResetPassword;