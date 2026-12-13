// FE-10 · Editar un equipo con PUT /api/equipos/:id.
// Reusa EquipoForm. Solo entra quien lo registró o un admin (igual que el backend);
// si alguien llega por URL sin permiso, ve un aviso en lugar del formulario.
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { actualizarEquipo, getEquipo } from '../services/api.js';
import EquipoForm from '../components/EquipoForm.jsx';
import Estado from '../components/Estado.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import useTitulo from '../hooks/useTitulo.js';

// Campos que se pueden dejar vacíos (docs/API.md §2)
const OPCIONALES = ['entrenador', 'telefono', 'integrantes', 'fundadoEn', 'descripcion'];

// El formulario trabaja con texto: los números y vacíos se convierten aquí
function aFormulario(equipo) {
  const texto = (v) => (v === undefined || v === null ? '' : String(v));
  return {
    nombre: texto(equipo.nombre),
    disciplina: texto(equipo.disciplina),
    municipio: texto(equipo.municipio),
    categoria: texto(equipo.categoria),
    rama: texto(equipo.rama),
    sede: texto(equipo.sede),
    entrenador: texto(equipo.entrenador),
    telefono: texto(equipo.telefono),
    integrantes: texto(equipo.integrantes),
    fundadoEn: texto(equipo.fundadoEn),
    descripcion: texto(equipo.descripcion),
    buscaJugadores: Boolean(equipo.buscaJugadores),
  };
}

export default function Editar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { puedeEditar } = useAuth();

  const [equipo, setEquipo] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useTitulo(equipo ? `Editar ${equipo.nombre}` : 'Editar equipo');

  const cargar = useCallback(() => {
    setCargando(true);
    setError(null);
    getEquipo(id)
      .then(setEquipo)
      .catch(setError)
      .finally(() => setCargando(false));
  }, [id]);

  useEffect(cargar, [cargar]);

  const guardar = async (datos) => {
    // limpiar() omite los opcionales vacíos; en PUT eso dejaría el valor viejo.
    // Si el equipo tenía valor y el usuario lo borró, se manda null para borrarlo (acordado con backend).
    const cambios = { ...datos };
    for (const campo of OPCIONALES) {
      const teniaValor = equipo[campo] !== undefined && equipo[campo] !== null && equipo[campo] !== '';
      if (!(campo in cambios) && teniaValor) cambios[campo] = null;
    }
    try {
      await actualizarEquipo(id, cambios);
    } catch (err) {
      // El 403 llega si cambió el dueño o el rol; se muestra como error general del formulario
      if (err.status === 403) err.message = 'No tienes permiso para editar este equipo.';
      throw err;
    }
    navigate(`/equipos/${id}`, { replace: true, state: { mensaje: 'Cambios guardados.' } });
  };

  return (
    <>
      <section className="franja">
        <div className="contenedor">
          <Link to={`/equipos/${id}`} className="volver">
            ← Volver al equipo
          </Link>
          <h1 className="titulo-display">
            Editar <span className="acento">equipo</span>
          </h1>
          {equipo && <p className="franja-subtitulo">{equipo.nombre}</p>}
        </div>
      </section>

      <section className="contenedor seccion">
        {cargando && <Estado tipo="cargando" />}

        {!cargando && error && (error.status === 404 || error.status === 400) && (
          <Estado tipo="vacio" titulo="Este equipo no existe" mensaje="Puede que lo hayan eliminado.">
            <Link to="/equipos" className="btn btn-naranja">
              Ver equipos
            </Link>
          </Estado>
        )}

        {!cargando && error && error.status !== 404 && error.status !== 400 && (
          <Estado tipo="error" mensaje={error.message} onReintentar={cargar} />
        )}

        {!cargando && equipo && !puedeEditar(equipo) && (
          <Estado
            tipo="vacio"
            titulo="Este equipo no es tuyo"
            mensaje="Solo quien lo registró o un administrador puede editarlo."
          >
            <Link to={`/equipos/${id}`} className="btn btn-naranja">
              Ver el equipo
            </Link>
          </Estado>
        )}

        {!cargando && equipo && puedeEditar(equipo) && (
          <EquipoForm
            inicial={aFormulario(equipo)}
            textoBoton="Guardar cambios"
            onSubmit={guardar}
            onCancelar={() => navigate(`/equipos/${id}`)}
          />
        )}
      </section>
    </>
  );
}
