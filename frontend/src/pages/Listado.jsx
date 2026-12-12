import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getEquipos } from '../services/api.js';
import EquipoCard from '../components/EquipoCard.jsx';
import Estado from '../components/Estado.jsx';

// FE-03 · Listado de equipos con estados cargando / error / vacío.
// FE-04 agrega los filtros (se leerán de la URL y se pasarán a getEquipos).
export default function Listado() {
  const [equipos, setEquipos] = useState([]);
  const [total, setTotal] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const respuesta = await getEquipos();
      setEquipos(respuesta.data);
      setTotal(respuesta.total ?? respuesta.data.length);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  let contenido;
  if (cargando) {
    contenido = <Estado tipo="cargando" />;
  } else if (error) {
    contenido = <Estado tipo="error" mensaje={error} onReintentar={cargar} />;
  } else if (equipos.length === 0) {
    contenido = (
      <Estado tipo="vacio" mensaje="Todavía nadie ha registrado un equipo.">
        <Link to="/equipos/nuevo" className="btn btn-azul">
          Registrar el primero
        </Link>
      </Estado>
    );
  } else {
    contenido = (
      <>
        <div className="barra-resultados">
          <p>
            <strong>{total} {total === 1 ? 'equipo' : 'equipos'}</strong>
          </p>
          <Link to="/equipos/nuevo" className="btn btn-azul">
            + Registrar equipo
          </Link>
        </div>
        <div className="grid-tarjetas">
          {equipos.map((equipo) => (
            <EquipoCard key={equipo._id} equipo={equipo} />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <section className="franja">
        <div className="contenedor">
          <h1 className="titulo-display">
            Equipos <span className="acento">y ligas</span>
          </h1>
        </div>
      </section>
      <section className="contenedor seccion">{contenido}</section>
    </>
  );
}
