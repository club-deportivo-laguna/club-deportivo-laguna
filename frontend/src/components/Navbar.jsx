import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { NOMBRE_APP } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

// Páginas que necesitan sesión: al salir desde ahí se regresa al listado
const RUTAS_PRIVADAS = [/^\/equipos\/nuevo$/, /^\/equipos\/[^/]+\/editar$/];

// Barra de navegación (FE-08): cambia según haya sesión o no.
export default function Navbar() {
  const { usuario, esAdmin, revisando, salir } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const alSalir = () => {
    salir();
    if (RUTAS_PRIVADAS.some((r) => r.test(location.pathname))) navigate('/equipos', { replace: true });
  };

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
          {usuario ? (
            <>
              <NavLink to="/equipos/nuevo">Registrar equipo</NavLink>
              <span className="menu-usuario">
                <span className="menu-usuario-nombre">{usuario.nombre}</span>
                {esAdmin && <span className="insignia-admin">ADMIN</span>}
              </span>
              <button type="button" className="btn btn-chico btn-contorno-claro" onClick={alSalir}>
                Salir
              </button>
            </>
          ) : (
            // Mientras se revisa el token guardado no se muestran botones de entrar
            !revisando && (
              <>
                <NavLink to="/login">Entrar</NavLink>
                <Link to="/registro" className="btn btn-naranja btn-chico">
                  Regístrate gratis
                </Link>
              </>
            )
          )}
        </nav>
      </div>
    </header>
  );
}
