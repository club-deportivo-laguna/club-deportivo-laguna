// FE-08 · Envuelve páginas que requieren sesión (Alta y Editar).
// Sin sesión manda a /login y guarda de dónde venía para regresar después.
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Estado from './Estado.jsx';

export default function RutaProtegida({ children }) {
  const { usuario, revisando } = useAuth();
  const location = useLocation();

  if (revisando) {
    return (
      <section className="contenedor seccion">
        <Estado tipo="cargando" />
      </section>
    );
  }

  if (!usuario) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ desde: location.pathname, mensaje: 'Entra a tu cuenta para continuar.' }}
      />
    );
  }

  return children;
}
