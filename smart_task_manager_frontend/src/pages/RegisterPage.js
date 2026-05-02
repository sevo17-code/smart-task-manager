import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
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
      await register(form);
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.response?.data?.detail || "Registration failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="page-card auth-card">
      <h1>Register</h1>
      <p className="muted-text">Create your account and start planning your day.</p>

      <form onSubmit={onSubmit} className="form-grid">
        <label className="field">
          <span>Username</span>
          <input className="input" name="username" value={form.username} onChange={onChange} required />
        </label>

        <label className="field">
          <span>Email</span>
          <input className="input" type="email" name="email" value={form.email} onChange={onChange} required />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            className="input"
            type="password"
            name="password"
            value={form.password}
            onChange={onChange}
            minLength={8}
            required
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        <button type="submit" className="button" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="muted-text">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </section>
  );
}

export default RegisterPage;

