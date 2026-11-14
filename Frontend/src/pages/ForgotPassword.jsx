import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  useEffect(() => {
  if (resendTimer <= 0) return;

  const timer = setTimeout(() => {
    setResendTimer((prev) => prev - 1);
  }, 1000);

  return () => clearTimeout(timer);
}, [resendTimer]);


  async function handleSubmit(event) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");
      setMessage("");
      setResendTimer(300);

      const response = await api.post("/users/forgot-password", {
        email,
      });

      setMessage(response.data.message);
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Unable to process your request."
      );
    const retryAfter = error.response?.data?.retryAfter;

    if (retryAfter) {
      setResendTimer(retryAfter);
    }
    } 
        
    finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Forgot password?</h1>
        <p>Enter your registered email to receive a reset link.</p>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          required
        />

        {error && <p className="form-error">{error}</p>}
        {message && <p>{message}</p>}

        <button
          type="submit"
          className="auth-button"
          disabled={loading || resendTimer > 0}
        >
          {loading
            ? "Sending..."
            : resendTimer > 0
              ? `Request another link in ${resendTimer}s`
              : "Send reset link"}
        </button>

        <p className="auth-footer">
          <Link to="/login">Back to login</Link>
        </p>
      </form>
    </div>
  );
}

export default ForgotPassword;