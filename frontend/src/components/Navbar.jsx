import { Link, NavLink } from 'react-router-dom';
import { NOMBRE_APP } from '../config.js';

// Barra de navegación. En FE-08 se conecta con la sesión
// (nombre del usuario, etiqueta ADMIN y botón Salir).
export default function Navbar() {
  return (
    <header className="encabezado">
      <div className="contenedor encabezado-interior">
        <Link to="/" className="marca">
          <span className="marca-logo" aria-hidden="true">LOGO</span>
          <span className="marca-nombre">{NOMBRE_APP}</span>
        </Link>
        <nav className="menu" aria-label="Principal">
          <NavLink to="/equipos" end>
            Equipos
          </NavLink>
          <NavLink to="/equipos/nuevo">Registrar equipo</NavLink>
          <NavLink to="/login">Entrar</NavLink>
          <Link to="/registro" className="btn btn-naranja btn-chico">
            Regístrate gratis
          </Link>
        </nav>
      </div>
    </header>
  );
}
