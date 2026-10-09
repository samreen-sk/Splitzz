
import { NavLink } from "react-router-dom";

function Navbar() {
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
      </nav>

      <div className="sidebar-bottom">
        <NavLink to="/login" className="nav-link">
          Login
        </NavLink>

        <NavLink to="/register" className="nav-link">
          Register
        </NavLink>
      </div>
    </aside>
  );
}

export default Navbar;
