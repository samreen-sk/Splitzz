
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { GoogleLogin } from "@react-oauth/google";

import { useApp } from "../context/AppContext";
import api from "../services/api";

function Login() {
  const { loginUser, setCurrentUser } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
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

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    const result = await loginUser(form.email, form.password);

    setLoading(false);

    if (!result.success) {
      setError(result.message);
      return;
    }

    const destination = location.state?.from?.pathname || "/dashboard";

    navigate(destination, { replace: true });
  }

  async function handleGoogleSuccess(credentialResponse) {
    try {
      setError("");

      const response = await api.post("/users/google", {
      credential: credentialResponse.credential,
      mode: "login",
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
        "Google login failed. Please try again."
      );
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Welcome back</h1>
        <p>Login to continue to Splitz.</p>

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
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        <div style={{ textAlign: "right" }}>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        {error && (
          <p className="form-error" role="alert">{error}</p>
        )}

        <button
          type="submit"
          className="auth-button"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <div style={{ textAlign: "center", margin: "16px 0" }}>
          <p>OR</p>

          <div style={{
              display: "flex",
              justifyContent: "center",
              width: "100%"
          }}>
              <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() => setError("Google login was unsuccessful.")}
                  useOneTap={false}
              />
          </div>
      </div>

        <p className="auth-footer">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;