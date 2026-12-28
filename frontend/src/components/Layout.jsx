import { NavLink, Outlet, Navigate } from "react-router-dom";
import { useAuth } from "../Auth";
import { Loading, label } from "./Shared";

export default function Layout() {
  const { user, loading, logout } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="shell">
      <aside>
        <div className="brand">
          <span className="brand-icon">O</span>
          <div>
            OpsDesk<small>Service operations</small>
          </div>
        </div>
        <nav>
          <NavLink to="/" end>
            Overview
          </NavLink>
          <NavLink to="/tickets">Ticket queue</NavLink>
          {user.role === "admin" && (
            <NavLink to="/audit">Audit history</NavLink>
          )}
        </nav>
        <div className="account">
          <strong>{user.name}</strong>
          <small>{label(user.role)}</small>
          <button className="ghost" onClick={logout}>
            Sign out
          </button>
        </div>
      </aside>
      <main>
        <header>
          <span>Operations workspace</span>
          <span className="muted">{user.email}</span>
        </header>
        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
