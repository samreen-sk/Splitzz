
import { NavLink } from "react-router-dom";

function Navbar() {
    return (
        <aside className="sidebar">
            <h2 className="brand">Splitzy</h2>

            <p className="nav-heading">MENU</p>

            <nav className="nav-links">
                <NavLink to="/dashboard">Dashboard</NavLink>
                <NavLink to="/invitations">Invitations</NavLink>
                <NavLink to="/history">Room History</NavLink>
            </nav>

            <div className="sidebar-bottom">
                <NavLink to="/login">Login</NavLink>
                <NavLink to="/register">Register</NavLink>
            </div>
        </aside>
    );
}

export default Navbar;
