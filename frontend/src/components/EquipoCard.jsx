import { Link } from 'react-router-dom';
import useCatalogos from '../hooks/useCatalogos.js';

// Tarjeta de un equipo en el listado.
// comoEnlace={false} la pinta sin enlace (vista previa del formulario).
export default function EquipoCard({ equipo, comoEnlace = true }) {
  const { etiqueta } = useCatalogos();
  const textoBusca = equipo.rama === 'femenil' ? 'Busca jugadoras' : 'Busca jugadores';

  const contenido = (
    <>
      <div className="tarjeta-cabecera">
        <span className="icono-disciplina" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7l4 3-1.5 5h-5L8 10z" />
          </svg>
        </span>
        <span className="sobretitulo">
          {etiqueta('disciplinas', equipo.disciplina)} · {etiqueta('categorias', equipo.categoria)}
        </span>
      </div>
      <h3 className="tarjeta-titulo">{equipo.nombre}</h3>
      <p className="texto-secundario">
        {[equipo.sede, equipo.municipio && etiqueta('municipios', equipo.municipio)].filter(Boolean).join(' · ')}
      </p>
      <div className="chips">
        {equipo.rama && <span className="chip chip-cielo">{etiqueta('ramas', equipo.rama)}</span>}
        {equipo.buscaJugadores && <span className="chip chip-naranja">{textoBusca}</span>}
      </div>
    </>
  );

  if (!comoEnlace) return <div className="tarjeta tarjeta-equipo">{contenido}</div>;
  return (
    <Link to={`/equipos/${equipo._id}`} className="tarjeta tarjeta-equipo">
      {contenido}
    </Link>
  );
}
