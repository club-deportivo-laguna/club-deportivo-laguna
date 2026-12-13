import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { eliminarEquipo, getEquipo } from '../services/api.js';
import Estado from '../components/Estado.jsx';
import DialogoConfirmar from '../components/DialogoConfirmar.jsx';
import useCatalogos from '../hooks/useCatalogos.js';
import { useAuth } from '../context/AuthContext.jsx';

// FE-05 · Detalle de un equipo.
// FE-09 · "Editar" para quien lo registró o admin; "Eliminar" solo admin, con confirmación.
export default function Detalle() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { etiqueta } = useCatalogos();
  const { esAdmin, puedeEditar } = useAuth();

  const [equipo, setEquipo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Diálogo de eliminar
  const [confirmando, setConfirmando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');

  const cerrarDialogo = useCallback(() => {
    setConfirmando(false);
    setErrorEliminar('');
  }, []);

  const confirmarEliminar = async () => {
    setEliminando(true);
    setErrorEliminar('');
    try {
      await eliminarEquipo(id);
      navigate('/equipos', { replace: true, state: { mensaje: `Se eliminó "${equipo.nombre}".` } });
    } catch (err) {
      // 401 lo atiende AuthContext (manda a /login); aquí 403, 404 o sin conexión
      if (err.status === 403) setErrorEliminar('Solo un administrador puede eliminar equipos.');
      else if (err.status === 404) setErrorEliminar('Este equipo ya no existe.');
      else if (err.status !== 401) setErrorEliminar(err.message);
      setEliminando(false);
    }
  };

  const cargar = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setEquipo(await getEquipo(id));
    } catch (err) {
      setError(err);
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  if (cargando) {
    return (
      <section className="contenedor seccion">
        <Estado tipo="cargando" />
      </section>
    );
  }

  if (error) {
    // 404 = no existe · 400 = el id ni siquiera tiene formato válido
    const noExiste = error.status === 404 || error.status === 400;
    return (
      <section className="contenedor seccion">
        {noExiste ? (
          <Estado tipo="vacio" titulo="Este equipo no existe" mensaje="Puede que lo hayan eliminado o que el enlace esté mal.">
            <Link to="/equipos" className="btn btn-azul">
              Ver equipos
            </Link>
          </Estado>
        ) : (
          <Estado tipo="error" mensaje={error.message} onReintentar={cargar} />
        )}
      </section>
    );
  }

  const textoBusca = equipo.rama === 'femenil' ? 'Busca jugadoras' : 'Busca jugadores';
  const datos = [
    { titulo: 'Sede', valor: equipo.sede },
    { titulo: 'Entrenador o capitán', valor: equipo.entrenador },
    { titulo: 'Fundado en', valor: equipo.fundadoEn },
    { titulo: 'Registrado por', valor: equipo.creadoPor?.nombre },
  ].filter((d) => d.valor !== undefined && d.valor !== null && d.valor !== '');

  return (
    <>
      <section className="franja">
        <div className="contenedor franja-detalle">
          <Link to="/equipos" className="volver">
            ← Volver a equipos
          </Link>
          {location.state?.mensaje && (
            <p className="aviso-exito" role="status">
              {location.state.mensaje}
            </p>
          )}
          <div className="detalle-encabezado">
            <span className="icono-disciplina grande" aria-hidden="true">
              <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7l4 3-1.5 5h-5L8 10z" />
              </svg>
            </span>
            <div>
              <div className="chips">
                <span className="chip chip-oscuro">{etiqueta('disciplinas', equipo.disciplina)}</span>
                {equipo.buscaJugadores && <span className="chip chip-naranja">{textoBusca}</span>}
              </div>
              <h1 className="titulo-display">{equipo.nombre}</h1>
            </div>
          </div>
          {(puedeEditar(equipo) || esAdmin) && (
            <div className="acciones-detalle">
              {puedeEditar(equipo) && (
                <Link to={`/equipos/${equipo._id}/editar`} className="btn btn-naranja btn-chico">
                  Editar equipo
                </Link>
              )}
              {esAdmin && (
                <button type="button" className="btn btn-chico btn-contorno-claro" onClick={() => setConfirmando(true)}>
                  Eliminar
                </button>
              )}
            </div>
          )}
          <dl className="marcador">
            <div>
              <dt>Municipio</dt>
              <dd>{etiqueta('municipios', equipo.municipio)}</dd>
            </div>
            <div>
              <dt>Categoría</dt>
              <dd>{etiqueta('categorias', equipo.categoria)}</dd>
            </div>
            <div>
              <dt>Rama</dt>
              <dd>{etiqueta('ramas', equipo.rama)}</dd>
            </div>
            <div>
              <dt>Integrantes</dt>
              <dd className="acento">{equipo.integrantes ?? '—'}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="contenedor seccion detalle-cuerpo">
        <article className="tarjeta tarjeta-grande">
          {equipo.descripcion && <p className="descripcion">{equipo.descripcion}</p>}
          <dl className="datos">
            {datos.map((d) => (
              <div key={d.titulo}>
                <dt>{d.titulo}</dt>
                <dd>{d.valor}</dd>
              </div>
            ))}
          </dl>
          {equipo.telefono && (
            <div className="contacto">
              <div>
                <p className="sobretitulo">Contacto</p>
                <p className="telefono">{equipo.telefono.replace(/(\d{3})(\d{3})(\d{4})/, '$1 $2 $3')}</p>
              </div>
              <a href={`tel:${equipo.telefono}`} className="btn btn-azul">
                Llamar al equipo
              </a>
            </div>
          )}
        </article>
      </section>

      {confirmando && (
        <DialogoConfirmar
          titulo="¿Eliminar este equipo?"
          mensaje={`"${equipo.nombre}" desaparecerá del catálogo. Esto no se puede deshacer.`}
          textoConfirmar="Sí, eliminar"
          ocupado={eliminando}
          error={errorEliminar}
          onConfirmar={confirmarEliminar}
          onCancelar={cerrarDialogo}
        />
      )}
    </>
  );
}
