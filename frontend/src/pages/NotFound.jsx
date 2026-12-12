import { Link } from 'react-router-dom';

// Cualquier ruta que no existe. FE-11 le da el diseño final.
export default function NotFound() {
  return (
    <section className="pagina-404">
      <p className="numero-404">404</p>
      <h1 className="titulo-display">Balón fuera de la cancha</h1>
      <p>La página que buscas no existe o se movió.</p>
      <div className="acciones">
        <Link to="/" className="btn btn-naranja">Ir al inicio</Link>
        <Link to="/equipos" className="btn btn-contorno">Ver equipos</Link>
      </div>
    </section>
  );
}
