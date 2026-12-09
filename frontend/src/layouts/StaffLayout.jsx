import { NavLink, Outlet } from "react-router-dom";
import { DASHBOARD } from "../services/authService";
import { logout } from "../services/api";
import { getStoredUser } from "../services/authService";
import NotificationBell from "../components/NotificationBell";
import "../styles/layouts/Layouts.css";

const ROLE_LABEL = {
  AGENT: "Support Agent",
  MANAGER: "Manager",
  ADMIN: "Admin",
};

function StaffLayout() {
  const user = getStoredUser();
  const role = localStorage.getItem("user_role");

  return (
    <div className="sl-shell">
      <header className="sl-topbar">
        <div className="sl-topbar-inner">
          <strong className="sl-brand">
            <span className="sl-logo">AI</span> Support
            <nav className="sl-nav">
                <NavLink
                  to={DASHBOARD[role] || "/"}
                  className={({ isActive }) => `sl-link ${isActive ? "sl-link-active" : ""}`}
                >
                  Dashboard
                </NavLink>
                {(role === "MANAGER" || role === "ADMIN") && (
                  <NavLink
                    to="/knowledge"
                    className={({ isActive }) => `sl-link ${isActive ? "sl-link-active" : ""}`}
                  >
                    Knowledge base
                  </NavLink>
                )}
            </nav>
          </strong>

          <div className="sl-user">
            <NotificationBell />

            <div className="sl-person">
              <span className="sl-avatar">
                {(user?.username || "?").charAt(0).toUpperCase()}
              </span>
              <div className="sl-person-text">
                <span className="sl-name">{user?.username}</span>
                <small>{ROLE_LABEL[role] || role}</small>
              </div>
            </div>

            <button type="button" className="sl-logout" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="sl-content">
        <Outlet />
      </main>
    </div>
  );
}

export default StaffLayout;