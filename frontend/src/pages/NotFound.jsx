import { Link } from 'react-router-dom';
import IconoDisciplina from '../components/IconoDisciplina.jsx';
import useTitulo from '../hooks/useTitulo.js';

// FE-11 · Cualquier ruta que no existe
export default function NotFound() {
  useTitulo('Página no encontrada');
  return (
    <section className="pagina-404" style={{ backgroundImage: 'url(/fotos/cancha-vacia.webp)' }}>
      <div className="pagina-404-tarjeta">
        <IconoDisciplina disciplina="futbol" tamano={88} />
        <p className="numero-404">404</p>
        <h1 className="titulo-display">
          Balón fuera <span className="acento">de la cancha</span>
        </h1>
        <p>La página que buscas no existe o se movió.</p>
        <div className="acciones">
          <Link to="/" className="btn btn-naranja">
            Ir al inicio
          </Link>
          <Link to="/equipos" className="btn btn-contorno">
            Ver equipos
          </Link>
        </div>
      </div>
    </section>
  );
}
