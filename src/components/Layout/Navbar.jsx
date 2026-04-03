import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  selectCurrentUser,
  selectUsers,
  switchUser,
} from "../../store/slices/authSlice";

const ROLE_COLORS = {
  manager: "#a855f7",
  admin: "#33c3ff",
  staff: "#f59e0b",
};

const ROLE_ICONS = {
  manager: "",
  admin: "",
  staff: "",
};

const ROLE_LABELS = {
  manager: "Manager",
  admin: "Admin ",
  staff: "Staff ",
};

const Navbar = ({ activeTab, setActiveTab }) => {
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);
  const users = useSelector(selectUsers);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const tabs = [
    { key: "scheduler", label: "Scheduler", icon: "📅" },
    { key: "appointments", label: "Appointments", icon: "📋" },
    { key: "staff", label: "Staff", icon: "👥" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="brand-name">Salon CRM</span>
      </div>

      <div className="navbar-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`nav-tab ${activeTab === tab.key ? "active" : ""}`}
            onClick={() => setActiveTab(tab.key)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="navbar-user" onClick={() => setShowUserMenu((v) => !v)}>
        <div
          className="user-avatar"
          style={{ background: ROLE_COLORS[currentUser.role] || "#888" }}
        >
          {currentUser.name.charAt(0)}
        </div>
        <div className="user-info">
          <span className="user-name">{currentUser.name}</span>
          <span
            className="user-role"
            style={{ color: ROLE_COLORS[currentUser.role] || "#888" }}
          >
            {ROLE_ICONS[currentUser.role]}{" "}
            {ROLE_LABELS[currentUser.role] || currentUser.role}
          </span>
        </div>
        <span className="user-chevron">▾</span>

        {showUserMenu && (
          <div className="user-dropdown">
            <p className="dropdown-label">Switch User</p>
            {users.map((u) => (
              <div
                key={u.id}
                className={`dropdown-item ${u.id === currentUser.id ? "active" : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  dispatch(switchUser(u.id));
                  setShowUserMenu(false);
                }}
              >
                <span style={{ color: ROLE_COLORS[u.role] || "#888" }}>
                  {ROLE_ICONS[u.role]}
                </span>
                <div>
                  <div className="di-name">{u.name}</div>
                  <div
                    className="di-role"
                    style={{ color: ROLE_COLORS[u.role] || "#888" }}
                  >
                    {ROLE_LABELS[u.role] || u.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
