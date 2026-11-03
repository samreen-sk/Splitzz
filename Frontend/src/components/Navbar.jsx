
import { NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

function Navbar() {
  const { currentUser, logoutUser } = useApp();
  const navigate = useNavigate();

  function handleLogout() {
    logoutUser();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="sidebar">
      <h2 className="brand">Splitzy</h2>

      <p className="nav-heading">MENU</p>

      <nav className="nav-links">
      
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/invitations"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Invitations
        </NavLink>

        <NavLink
          to="/history"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          Room History
        </NavLink>
        <NavLink
          to="/account-settings"
          className={({ isActive }) =>
            isActive ? "nav-link active" : "nav-link"
          }
        >
          <span>Account Settings</span>
        </NavLink>

      </nav>

      <div className="sidebar-bottom">
        {currentUser && (
          <>
            <p className="user-name">{currentUser.name}</p>
            <button
              type="button"
              className="logout-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

export default Navbar;
