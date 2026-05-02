import React from "react";
import { Link, NavLink } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

function Navbar() {
  const { token, user, logout } = useAuth();

  return (
    <header className="nav-shell">
      <Link to="/" className="brand">
        Smart Task Manager
      </Link>

      <nav className="nav-links">
        {!token && (
          <>
            <NavLink to="/login" className="nav-link">
              Login
            </NavLink>
            <NavLink to="/register" className="nav-link">
              Register
            </NavLink>
          </>
        )}

        {token && (
          <>
            <NavLink to="/dashboard" className="nav-link">
              Dashboard
            </NavLink>
            <NavLink to="/categories" className="nav-link">
              Categories
            </NavLink>
            <span className="user-pill">{user?.username || "User"}</span>
            <button type="button" className="button button-ghost" onClick={logout}>
              Logout
            </button>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;

