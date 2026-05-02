import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email_or_username: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || "Login failed. Please check your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-card auth-card">
      <h1>Login</h1>
      <p className="muted-text">Welcome back. Let&apos;s get your tasks under control.</p>

      <form onSubmit={onSubmit} className="form-grid">
        <label className="field">
          <span>Email or Username</span>
          <input
            className="input"
            name="email_or_username"
            value={form.email_or_username}
            onChange={onChange}
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            className="input"
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            required
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="muted-text">
        No account yet? <Link to="/register">Create one</Link>
      </p>
    </section>
  );
}

export default LoginPage;

