import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { getEquipos } from '../services/api.js';
import EquipoCard from '../components/EquipoCard.jsx';
import Estado from '../components/Estado.jsx';
import useTitulo from '../hooks/useTitulo.js';
import Filtros from '../components/Filtros.jsx';
import useCatalogos from '../hooks/useCatalogos.js';

// Filtros que entiende GET /api/equipos (docs/API.md §3)
const CLAVES_FILTRO = ['disciplina', 'municipio', 'categoria', 'rama', 'q', 'buscaJugadores'];

// FE-03 · Listado con estados cargando / error / vacío.
// FE-04 · Los filtros viven en la URL (?disciplina=futbol&municipio=torreon):
//         se pueden compartir y sobreviven a recargar la página.
export default function Listado() {
  useTitulo('Equipos');
  const location = useLocation(); // aviso al volver de eliminar (FE-09)
  const [searchParams, setSearchParams] = useSearchParams();
  const { etiqueta } = useCatalogos();

  const filtros = Object.fromEntries(CLAVES_FILTRO.map((clave) => [clave, searchParams.get(clave) || '']));
  const hayFiltros = Object.values(filtros).some(Boolean);
  const consulta = searchParams.toString();

  const [equipos, setEquipos] = useState([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const params = Object.fromEntries(new URLSearchParams(consulta));
      const respuesta = await getEquipos(params);
      setEquipos(respuesta.data);
      setTotal(respuesta.total ?? respuesta.data.length);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, [consulta]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const cambiarFiltro = useCallback(
    (clave, valor) => {
      setSearchParams((actuales) => {
        const nuevos = new URLSearchParams(actuales);
        if (valor) nuevos.set(clave, valor);
        else nuevos.delete(clave);
        return nuevos;
      });
    },
    [setSearchParams]
  );

  const limpiarFiltros = () => setSearchParams({});

  // "6 equipos de Fútbol en Torreón"
  const resumen = [
    filtros.disciplina && `de ${etiqueta('disciplinas', filtros.disciplina)}`,
    filtros.rama && etiqueta('ramas', filtros.rama).toLowerCase(),
    filtros.categoria && `categoría ${etiqueta('categorias', filtros.categoria).toLowerCase()}`,
    filtros.municipio && `en ${etiqueta('municipios', filtros.municipio)}`,
  ]
    .filter(Boolean)
    .join(' ');

  let contenido;
  if (cargando) {
    contenido = <Estado tipo="cargando" />;
  } else if (error) {
    contenido = <Estado tipo="error" mensaje={error} onReintentar={cargar} />;
  } else if (equipos.length === 0) {
    contenido = hayFiltros ? (
      <Estado tipo="vacio" mensaje="No hay equipos con esos filtros todavía. Prueba con otros o registra el primero.">
        <button type="button" className="btn btn-contorno" onClick={limpiarFiltros}>
          Limpiar filtros
        </button>
        <Link to="/equipos/nuevo" className="btn btn-azul">
          Registrar equipo
        </Link>
      </Estado>
    ) : (
      <Estado tipo="vacio" mensaje="Todavía nadie ha registrado un equipo.">
        <Link to="/equipos/nuevo" className="btn btn-azul">
          Registrar el primero
        </Link>
      </Estado>
    );
  } else {
    contenido = (
      <div className="grid-tarjetas">
        {equipos.map((equipo) => (
          <EquipoCard key={equipo._id} equipo={equipo} />
        ))}
      </div>
    );
  }

  return (
    <>
      <section className="franja">
        <div className="contenedor franja-listado">
          <h1 className="titulo-display">
            Equipos <span className="acento">y ligas</span>
          </h1>
          {location.state?.mensaje && (
            <p className="aviso-exito" role="status">
              {location.state.mensaje}
            </p>
          )}
          <Filtros valores={filtros} onCambiar={cambiarFiltro} onLimpiar={limpiarFiltros} />
        </div>
      </section>
      <section className="contenedor seccion">
        {!cargando && !error && equipos.length > 0 && (
          <div className="barra-resultados">
            <p>
              <strong>
                {total} {total === 1 ? 'equipo' : 'equipos'}
              </strong>{' '}
              {resumen}
            </p>
            <Link to="/equipos/nuevo" className="btn btn-azul">
              + Registrar equipo
            </Link>
          </div>
        )}
        {contenido}
      </section>
    </>
  );
}
