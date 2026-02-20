import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const NavBar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login");
  };

  return (
    <nav className="nav">
      <div className="nav-left">
        <Link to={user?.role === "client" ? "/client-dashboard" : "/dashboard"} className="nav-brand">
          Student Pocket Money
        </Link>
      </div>
      <div className="nav-right">
        {token && user ? (
          <>
            {user.role === "student" ? (
              <>
                <Link to="/tasks">Tasks</Link>
                <Link to="/dashboard">Dashboard</Link>
              </>
            ) : (
              <>
                <Link to="/client-dashboard">My Tasks</Link>
                <Link to="/post">Post Task</Link>
              </>
            )}
            <Link to="/profile">Profile</Link>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
