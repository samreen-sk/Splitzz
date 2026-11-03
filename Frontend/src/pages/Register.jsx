import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

import { useApp } from "../context/AppContext";
import api from "../services/api";

function Register() {
  const { registerUser, setCurrentUser } = useApp();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter your name.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const result = await registerUser({
        name: form.name,
        email: form.email,
        password: form.password,
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      navigate("/verify-otp", {
        state: { email: result.email },
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSuccess(credentialResponse) {
  try {
    setError("");

    const response = await api.post("/users/google", {
      credential: credentialResponse.credential,
      mode: "register",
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
      error.response?.data?.message ||
      "Google registration failed. Please try again."
    );
  }
}

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Create account</h1>
        <p>Start sharing expenses with Splitzy.</p>

        <label htmlFor="name">Full name</label>
        <input
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Your name"
          autoComplete="name"
          required
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          autoComplete="email"
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          placeholder="At least 8 characters"
          autoComplete="new-password"
          minLength={8}
          required
        />

        <label htmlFor="confirmPassword">Confirm password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter password"
          autoComplete="new-password"
          required
        />

        {error && (
          <p className="form-error" role="alert">{error}</p>
        )}

        <button
          type="submit"
          className="auth-button"
          disabled={loading}
        >
          {loading ? "Sending OTP..." : "Create account"}
        </button>

        <div style={{ textAlign: "center", margin: "16px 0" }}>
        <p>OR</p>

        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => setError("Google registration was unsuccessful.")}
          useOneTap={false}
        />
      </div>

        <p className="auth-footer">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;