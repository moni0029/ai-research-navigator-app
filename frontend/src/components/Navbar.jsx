import { useState } from "react";

import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function Navbar({ onHomeClick }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { user, logout } = useAuth();

  // ==========================================
  // HOME NAVIGATION
  // ==========================================

  const handleHomeClick = () => {
    if (onHomeClick) {
      onHomeClick();
    }

    navigate("/dashboard");

    setMobileMenuOpen(false);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    logout();

    setMobileMenuOpen(false);

    navigate("/login", {
      replace: true,
    });
  };

  // ==========================================
  // NAVIGATION ITEMS
  // ==========================================

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: "⌂",
    },
    {
      name: "Discover Research",
      path: "/discover",
      icon: "⌕",
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: "▥",
    },
    {
      name: "Research Lab",
      path: "/research-lab",
      icon: "⚗",
    },
    {
      name: "Paper Analysis",
      path: "/research-analysis",
      icon: "◈",
    },
    {
      name: "Saved Papers",
      path: "/saved",
      icon: "☆",
    },
  ];

  // ==========================================
  // USER DISPLAY
  // ==========================================

  const userName = user?.full_name || "Researcher";

  const userInitial =
    userName.trim().charAt(0).toUpperCase() || "U";

  // ==========================================
  // NAVIGATION LINKS
  // ==========================================

  const renderNavItems = () =>
    navItems.map((item) => {
      const active =
        location.pathname === item.path ||
        (item.path === "/saved" &&
          location.pathname.startsWith("/saved/"));

      return (
        <Link
          key={item.path}
          to={item.path}
          onClick={() => setMobileMenuOpen(false)}
          className={`nav-link ${active ? "active" : ""}`}
        >
          <span className="nav-icon">
            {item.icon}
          </span>

          {item.name}
        </Link>
      );
    });

  // ==========================================
  // SETTINGS BUTTON
  // ==========================================

  const renderSettingsButton = () => (
    <Link
      to="/settings"
      onClick={() => setMobileMenuOpen(false)}
      className={`navbar-settings-button ${
        location.pathname === "/settings" ? "active" : ""
      }`}
      aria-current={
        location.pathname === "/settings" ? "page" : undefined
      }
    >
      <span className="navbar-settings-icon">
        ⚙
      </span>

      <span>Settings</span>
    </Link>
  );

  // ==========================================
  // NAVBAR
  // ==========================================

  return (
    <header className="app-navbar">

      <div className="navbar-inner">

        {/* LOGO */}

        <button
  type="button"
  className="navbar-brand"
  onClick={handleHomeClick}
>
  <img
    src="/logo.png"
    alt="AI Research Navigator"
    className="w-12 h-12 object-contain rounded-lg"
  />

  <span>
    Research
    <span className="brand-highlight">Navigator</span>
  </span>
</button>

        {/* DESKTOP NAVIGATION */}

        <nav className="desktop-navigation">
          {renderNavItems()}
        </nav>

        {/* SETTINGS BUTTON */}

        <div className="navbar-theme-controls">
  <Link
    to="/settings"
    onClick={() => setMobileMenuOpen(false)}
    style={{
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "9px",
      padding: "11px 19px",
      borderRadius: "11px",
      background: "linear-gradient(135deg, #06b6d4, #2563eb)",
      color: "#ffffff",
      fontSize: "13px",
      fontWeight: "700",
      textDecoration: "none",
      whiteSpace: "nowrap",
      border: "1px solid rgba(56, 189, 248, 0.35)",
    }}
  >
    ⚙ Settings
  </Link>
</div>

        {/* USER PROFILE AND LOGOUT */}

        <div className="navbar-user">

          <div className="navbar-user-info">

            <div className="navbar-user-avatar">
              {userInitial}
            </div>

            <div className="navbar-user-details">

              <span className="navbar-user-name">
                {userName}
              </span>

              <span className="navbar-user-status">
                Online
              </span>

            </div>

          </div>

          <button
            type="button"
            className="navbar-logout-button"
            onClick={handleLogout}
            title="Logout"
          >
            ↪ Logout
          </button>

        </div>

        {/* MOBILE MENU BUTTON */}

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() =>
            setMobileMenuOpen(!mobileMenuOpen)
          }
          aria-label="Toggle navigation"
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>

      </div>

      {/* MOBILE NAVIGATION */}

      {mobileMenuOpen && (

        <nav className="mobile-navigation">

          {renderNavItems()}

          {/* MOBILE SETTINGS */}

          <div className="mobile-theme-controls">
            {renderSettingsButton()}
          </div>

          {/* MOBILE USER DETAILS */}

          <div className="mobile-user-info">

            <div className="navbar-user-avatar">
              {userInitial}
            </div>

            <div>

              <span className="navbar-user-name">
                {userName}
              </span>

              <p className="navbar-user-status">
                {user?.email || ""}
              </p>

            </div>

          </div>

          {/* MOBILE LOGOUT */}

          <button
            type="button"
            className="mobile-logout-button"
            onClick={handleLogout}
          >
            ↪ Logout
          </button>

        </nav>

      )}

    </header>
  );
}

export default Navbar;