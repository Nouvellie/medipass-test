import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Barra de navegación superior con rol del usuario y cierre de sesión
export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/licenses" className="brand">
          Medipass <span>LME</span>
        </Link>

        <div className="navbar-user">
          <div className="user-meta">
            <strong>{user.nombre}</strong>
            <span className={`role-badge role-${user.role}`}>
              {user.role === "admin" ? "Administrador" : `Médico • ${user.rut ?? ""}`}
            </span>
          </div>
          <button type="button" className="btn btn-secondary" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </header>
  );
}