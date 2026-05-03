import { LayoutDashboard, ListTodo, LogOut, PanelsTopLeft } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const Layout = () => {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">ProjectFlow</div>
        <nav className="nav">
          <NavLink to="/dashboard">
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/projects">
            <PanelsTopLeft size={18} /> Projects
          </NavLink>
          <NavLink to="/tasks">
            <ListTodo size={18} /> Tasks
          </NavLink>
        </nav>
        <div className="profile">
          <div>
            <strong>{user.name}</strong>
            <span>{user.role}</span>
          </div>
          <button className="icon-button" onClick={logout} title="Log out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
