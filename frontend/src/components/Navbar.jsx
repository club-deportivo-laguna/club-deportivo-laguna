import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { NOMBRE_APP } from '../config.js';
import { useAuth } from '../context/AuthContext.jsx';

// Páginas que necesitan sesión: al salir desde ahí se regresa al listado
const RUTAS_PRIVADAS = [/^\/equipos\/nuevo$/, /^\/equipos\/[^/]+\/editar$/];

// Barra de navegación (FE-08 sesión, FE-12 logo y menú en celular)
export default function Navbar() {
  const { usuario, esAdmin, revisando, salir } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [abierto, setAbierto] = useState(false);

  // En celular el menú se cierra al cambiar de página
  useEffect(() => setAbierto(false), [location.pathname, location.search]);

  const alSalir = () => {
    salir();
    if (RUTAS_PRIVADAS.some((r) => r.test(location.pathname))) navigate('/equipos', { replace: true });
  };

  return (
    <header className="encabezado">
      <div className="contenedor encabezado-interior">
        <Link to="/" className="marca">
          <img className="marca-imagen" src="/deporlaguna-logo-claro.svg" alt={`${NOMBRE_APP}, ir al inicio`} />
        </Link>
        <button
          type="button"
          className="boton-menu"
          aria-expanded={abierto}
          aria-controls="menu-principal"
          onClick={() => setAbierto((a) => !a)}
        >
          <span className="boton-menu-icono" aria-hidden="true" />
          <span className="sr-only">{abierto ? 'Cerrar menú' : 'Abrir menú'}</span>
        </button>
        <nav id="menu-principal" className={`menu ${abierto ? 'abierto' : ''}`} aria-label="Principal">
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
