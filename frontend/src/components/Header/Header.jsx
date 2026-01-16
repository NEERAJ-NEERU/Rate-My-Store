import React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext.jsx";
import "./Header.css";

/**
 * Header Component
 * Displays page title, user info, and navigation/logout options
 */
const Header = ({ title }) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      logout();
      toast.success("Logged out successfully");
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Error logging out");
    }
  };

  const handlePasswordUpdate = () => {
    navigate("/update-password");
  };

  return (
    <header className="header">
      <div className="header-left">
        <h2 className="header-title">{title}</h2>
      </div>

      <div className="header-right">
        {user && (
          <>
            <div className="user-info">
              <span className="user-name">{user.email}</span>
              <span className={`user-role role-${user.role}`}>{user.role}</span>
            </div>

            <div className="header-actions">
              <button
                className="icon-btn update-password-btn"
                onClick={handlePasswordUpdate}
                title="Update Password"
              >
                🔐
              </button>

              <button
                className="logout-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
