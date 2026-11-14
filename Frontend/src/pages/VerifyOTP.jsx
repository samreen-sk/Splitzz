import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useApp } from "../context/AppContext";

function verifyOTP() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setCurrentUser } = useApp();

  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(300);

  useEffect(() => {
  if (resendTimer <= 0) return;

  const timer = setTimeout(() => {
    setResendTimer((prev) => prev - 1);
  }, 1000);

  return () => clearTimeout(timer);
}, [resendTimer]);


  async function handleVerify(event) {
    event.preventDefault();

    if (!email) {
      setError("Registration email is missing. Please register again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.post("/users/verify-otp", {
        email,
        otp,
      });

      const { user, token } = response.data.data;

      localStorage.setItem("splitzy_token", token);

      setCurrentUser({
        id: String(user.id || user._id),
        name: user.name,
        email: user.email,
        authProvider: user.authProvider,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
  if (resendTimer > 0) return;

  try {
    setError("");
    setMessage("");

    const response = await api.post("/users/resend-otp", {
      email,
    });

    setMessage(response.data.message);
    setResendTimer(300);
  } catch (error) {
    const retryAfter = error.response?.data?.retryAfter;

    if (retryAfter) {
      setResendTimer(retryAfter);
    }

    setError(
      error.response?.data?.message || "Unable to resend OTP."
    );
  }
}

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleVerify}>
        <h1>Verify your email</h1>

        <p>
          We sent a 6-digit OTP to <strong>{email}</strong>.
        </p>

        <label htmlFor="otp">Enter OTP</label>

        <input
          id="otp"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={otp}
          onChange={(event) =>
            setOtp(event.target.value.replace(/\D/g, ""))
          }
          placeholder="000000"
          required
        />

        {error && <p className="form-error" role="alert">{error}</p>}
        {message && <p>{message}</p>}

        <button
          type="submit"
          className="auth-button"
          disabled={loading}
        >
          {loading ? "Verifying..." : "Verify OTP"}
        </button>

        <button
          type="button"
          className="secondary-button"
          onClick={handleResend}
          disabled={resendTimer > 0}
        >
          {resendTimer > 0
            ? `Resend OTP in ${resendTimer}s`
            : "Resend OTP"}
        </button>

        <p className="auth-footer">
          <Link to="/register">Back to registration</Link>
        </p>
      </form>
    </div>
  );
}

export default verifyOTP;