import { Link } from "react-router-dom";
import { useContext, useEffect } from "react";
import { AuthContext } from "../context/AuthContext";
import { registerUserSocket } from "../socket/socket";
import NotificationBell from "./NotificationBell";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  // Register user for personal socket notifications when they log in
  useEffect(() => {
    if (user?._id) {
      registerUserSocket(user._id);
    }
  }, [user]);

  if (!user) {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="navbar-logo">Community Help Exchange</div>
      <div className="navbar-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/profile">Profile</Link>
        <NotificationBell />
        <span className="navbar-credits">Credits: {user.credits}</span>
        <button type="button" onClick={logout} className="secondary-button">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
