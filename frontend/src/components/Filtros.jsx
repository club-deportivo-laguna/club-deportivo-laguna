import { useEffect, useState } from 'react';
import IconoDisciplina from './IconoDisciplina.jsx';
import useCatalogos from '../hooks/useCatalogos.js';

// FE-04 · Filtros del listado. No guarda estado propio de los filtros:
// los recibe de la URL (valores) y avisa los cambios con onCambiar(clave, valor).
export default function Filtros({ valores, onCambiar, onLimpiar }) {
  const { disciplinas, municipios, categorias, ramas } = useCatalogos();

  // La búsqueda espera a que dejes de escribir 400 ms para no pedir al API en cada letra.
  const [texto, setTexto] = useState(valores.q);
  useEffect(() => setTexto(valores.q), [valores.q]);
  useEffect(() => {
    if (texto === valores.q) return undefined;
    const espera = setTimeout(() => onCambiar('q', texto.trim()), 400);
    return () => clearTimeout(espera);
  }, [texto, valores.q, onCambiar]);

  const hayFiltros = Object.values(valores).some(Boolean);

  const Selector = ({ clave, etiqueta, opciones }) => (
    <label className="filtro-select">
      <span className="sr-only">{etiqueta}</span>
      <select
        value={valores[clave]}
        onChange={(e) => onCambiar(clave, e.target.value)}
        className={valores[clave] ? 'activo' : ''}
      >
        <option value="">{etiqueta}: todas</option>
        {opciones.map((o) => (
          <option key={o.value} value={o.value}>
            {etiqueta}: {o.label}
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="filtros">
      <label className="buscador">
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <span className="sr-only">Buscar equipo por nombre</span>
        <input
          type="search"
          placeholder="Busca un equipo por nombre"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
        />
      </label>

      <div className="pastillas" role="group" aria-label="Disciplina">
        <button
          type="button"
          className={`pastilla ${!valores.disciplina ? 'activa' : ''}`}
          aria-pressed={!valores.disciplina}
          onClick={() => onCambiar('disciplina', '')}
        >
          Todas
        </button>
        {disciplinas.map((d) => (
          <button
            key={d.value}
            type="button"
            className={`pastilla ${valores.disciplina === d.value ? 'activa' : ''}`}
            aria-pressed={valores.disciplina === d.value}
            onClick={() => onCambiar('disciplina', d.value)}
          >
            <IconoDisciplina disciplina={d.value} tamano={22} />
            {d.label}
          </button>
        ))}
      </div>

      <div className="filtros-secundarios">
        {Selector({ clave: 'municipio', etiqueta: 'Municipio', opciones: municipios })}
        {Selector({ clave: 'categoria', etiqueta: 'Categoría', opciones: categorias })}
        {Selector({ clave: 'rama', etiqueta: 'Rama', opciones: ramas })}
        <button
          type="button"
          className={`pastilla pastilla-chica ${valores.buscaJugadores ? 'activa' : ''}`}
          aria-pressed={Boolean(valores.buscaJugadores)}
          onClick={() => onCambiar('buscaJugadores', valores.buscaJugadores ? '' : 'true')}
        >
          Solo los que buscan jugadores
        </button>
        {hayFiltros && (
          <button type="button" className="enlace-claro" onClick={onLimpiar}>
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
