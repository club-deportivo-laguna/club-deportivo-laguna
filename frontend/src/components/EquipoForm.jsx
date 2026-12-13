import { useState } from 'react';
import useCatalogos from '../hooks/useCatalogos.js';
import EquipoCard from './EquipoCard.jsx';

// FE-06 · Formulario controlado de equipo. Lo usan Alta (FE-06) y Editar (FE-10).
//   <EquipoForm inicial={...} textoBoton="..." onSubmit={async (datos) => {...}} onCancelar={...} />
// onSubmit recibe los datos ya limpios; si lanza un ApiError con details,
// los mensajes se pintan debajo de cada campo.

export const FORM_VACIO = {
  nombre: '',
  disciplina: '',
  municipio: '',
  categoria: '',
  rama: '',
  sede: '',
  entrenador: '',
  telefono: '',
  integrantes: '',
  fundadoEn: '',
  descripcion: '',
  buscaJugadores: false,
};

const ANIO_ACTUAL = new Date().getFullYear();

// Mismas reglas que el modelo Equipo del backend (docs/API.md §2)
export function validar(f) {
  const errores = {};
  const largo = (texto) => texto.trim().length;
  const esEntero = (texto) => /^-?\d+$/.test(String(texto).trim());

  if (largo(f.nombre) < 3) errores.nombre = 'El nombre debe tener al menos 3 caracteres';
  else if (largo(f.nombre) > 80) errores.nombre = 'Máximo 80 caracteres';

  if (!f.disciplina) errores.disciplina = 'Elige una disciplina';
  if (!f.municipio) errores.municipio = 'Elige un municipio';
  if (!f.categoria) errores.categoria = 'Elige una categoría';
  if (!f.rama) errores.rama = 'Elige una rama';

  if (largo(f.sede) < 3) errores.sede = 'Indica la cancha o unidad deportiva (mínimo 3 caracteres)';
  else if (largo(f.sede) > 100) errores.sede = 'Máximo 100 caracteres';

  if (largo(f.entrenador) > 80) errores.entrenador = 'Máximo 80 caracteres';

  if (f.telefono.trim() && !/^\d{10}$/.test(f.telefono.trim())) errores.telefono = 'Deben ser 10 dígitos, sin espacios';

  if (String(f.integrantes).trim()) {
    const n = Number(f.integrantes);
    if (!esEntero(f.integrantes) || n < 5 || n > 40) errores.integrantes = 'Un número entero entre 5 y 40';
  }

  if (String(f.fundadoEn).trim()) {
    const n = Number(f.fundadoEn);
    if (!esEntero(f.fundadoEn) || n < 1950 || n > ANIO_ACTUAL) errores.fundadoEn = `Un año entre 1950 y ${ANIO_ACTUAL}`;
  }

  if (f.descripcion.length > 500) errores.descripcion = 'Máximo 500 caracteres';
  return errores;
}

// Quita espacios, omite los opcionales vacíos y convierte números
// (así lo pide el backend en docs/global_log.md).
export function limpiar(f) {
  const datos = {
    nombre: f.nombre.trim(),
    disciplina: f.disciplina,
    municipio: f.municipio,
    categoria: f.categoria,
    rama: f.rama,
    sede: f.sede.trim(),
    buscaJugadores: Boolean(f.buscaJugadores),
  };
  if (f.entrenador.trim()) datos.entrenador = f.entrenador.trim();
  if (f.telefono.trim()) datos.telefono = f.telefono.trim();
  if (f.descripcion.trim()) datos.descripcion = f.descripcion.trim();
  if (String(f.integrantes).trim()) datos.integrantes = Number(f.integrantes);
  if (String(f.fundadoEn).trim()) datos.fundadoEn = Number(f.fundadoEn);
  return datos;
}

export default function EquipoForm({ inicial, textoBoton, onSubmit, onCancelar }) {
  const { disciplinas, municipios, categorias, ramas } = useCatalogos();
  const [form, setForm] = useState({ ...FORM_VACIO, ...inicial });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo, valor) => {
    setForm((anterior) => ({ ...anterior, [campo]: valor }));
    if (errores[campo]) setErrores((anteriores) => ({ ...anteriores, [campo]: undefined }));
  };
  const alEscribir = (e) => cambiar(e.target.name, e.target.type === 'checkbox' ? e.target.checked : e.target.value);

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validar(form);
    setErrores(encontrados);
    const cuantos = Object.keys(encontrados).length;
    if (cuantos) {
      setErrorGeneral(`Revisa ${cuantos === 1 ? 'el campo marcado' : `los ${cuantos} campos marcados`} en rojo.`);
      return;
    }
    setEnviando(true);
    setErrorGeneral(null);
    try {
      await onSubmit(limpiar(form));
    } catch (err) {
      setErrores(err.details || {});
      setErrorGeneral(err.message);
      setEnviando(false);
    }
  };

  const claseCampo = (campo) => `campo ${errores[campo] ? 'campo-error' : ''}`;
  const Mensaje = ({ campo, ayuda }) =>
    errores[campo] ? (
      <span className="mensaje-error" id={`error-${campo}`}>
        {errores[campo]}
      </span>
    ) : ayuda ? (
      <span className="ayuda">{ayuda}</span>
    ) : null;
  const aria = (campo) => (errores[campo] ? { 'aria-invalid': true, 'aria-describedby': `error-${campo}` } : {});

  const vistaPrevia = {
    ...form,
    _id: 'vista-previa',
    nombre: form.nombre.trim() || 'Nombre del equipo',
    sede: form.sede.trim() || 'Sede',
    disciplina: form.disciplina || 'disciplina',
    categoria: form.categoria || 'categoría',
  };

  return (
    <div className="formulario-con-vista">
      <form className="tarjeta tarjeta-grande formulario" onSubmit={enviar} noValidate>
        {errorGeneral && (
          <div className="alerta-error" role="alert">
            {errorGeneral}
          </div>
        )}

        <label className={claseCampo('nombre')}>
          Nombre del equipo *
          <input name="nombre" value={form.nombre} onChange={alEscribir} maxLength={80} {...aria('nombre')} />
          {Mensaje({ campo: 'nombre' })}
        </label>

        <fieldset className={claseCampo('disciplina')} {...aria('disciplina')}>
          <legend>Disciplina *</legend>
          <div className="pastillas">
            {disciplinas.map((d) => (
              <label key={d.value} className={`pastilla pastilla-form ${form.disciplina === d.value ? 'activa' : ''}`}>
                <input
                  type="radio"
                  name="disciplina"
                  value={d.value}
                  checked={form.disciplina === d.value}
                  onChange={alEscribir}
                  className="sr-only"
                />
                {d.label}
              </label>
            ))}
          </div>
          {Mensaje({ campo: 'disciplina' })}
        </fieldset>

        <div className="fila-2">
          <label className={claseCampo('municipio')}>
            Municipio *
            <select name="municipio" value={form.municipio} onChange={alEscribir} {...aria('municipio')}>
              <option value="">Elige…</option>
              {municipios.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            {Mensaje({ campo: 'municipio' })}
          </label>
          <label className={claseCampo('categoria')}>
            Categoría *
            <select name="categoria" value={form.categoria} onChange={alEscribir} {...aria('categoria')}>
              <option value="">Elige…</option>
              {categorias.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            {Mensaje({ campo: 'categoria' })}
          </label>
        </div>

        <fieldset className={claseCampo('rama')} {...aria('rama')}>
          <legend>Rama *</legend>
          <div className="segmentado">
            {ramas.map((r) => (
              <label key={r.value} className={form.rama === r.value ? 'activa' : ''}>
                <input
                  type="radio"
                  name="rama"
                  value={r.value}
                  checked={form.rama === r.value}
                  onChange={alEscribir}
                  className="sr-only"
                />
                {r.label}
              </label>
            ))}
          </div>
          {Mensaje({ campo: 'rama' })}
        </fieldset>

        <label className={claseCampo('sede')}>
          Sede (cancha o unidad deportiva) *
          <input name="sede" value={form.sede} onChange={alEscribir} maxLength={100} placeholder="Ej. Unidad Deportiva Torreón" {...aria('sede')} />
          {Mensaje({ campo: 'sede' })}
        </label>

        <div className="fila-2">
          <label className={claseCampo('telefono')}>
            Teléfono
            <input name="telefono" value={form.telefono} onChange={alEscribir} inputMode="numeric" placeholder="10 dígitos" {...aria('telefono')} />
            {Mensaje({ campo: 'telefono' })}
          </label>
          <label className={claseCampo('entrenador')}>
            Entrenador o capitán
            <input name="entrenador" value={form.entrenador} onChange={alEscribir} maxLength={80} placeholder="Opcional" {...aria('entrenador')} />
            {Mensaje({ campo: 'entrenador' })}
          </label>
          <label className={claseCampo('integrantes')}>
            Integrantes
            <input name="integrantes" type="number" min="5" max="40" value={form.integrantes} onChange={alEscribir} {...aria('integrantes')} />
            {Mensaje({ campo: 'integrantes', ayuda: 'Entre 5 y 40' })}
          </label>
          <label className={claseCampo('fundadoEn')}>
            Fundado en
            <input name="fundadoEn" type="number" min="1950" max={ANIO_ACTUAL} value={form.fundadoEn} onChange={alEscribir} placeholder="Año, ej. 2018" {...aria('fundadoEn')} />
            {Mensaje({ campo: 'fundadoEn' })}
          </label>
        </div>

        <label className={claseCampo('descripcion')}>
          Descripción
          <textarea name="descripcion" rows="3" value={form.descripcion} onChange={alEscribir} placeholder="Horarios, requisitos, posiciones que buscan…" {...aria('descripcion')} />
          {Mensaje({ campo: 'descripcion', ayuda: `${form.descripcion.length} / 500` })}
        </label>

        <label className="interruptor">
          El equipo está buscando jugadores
          <input type="checkbox" name="buscaJugadores" checked={form.buscaJugadores} onChange={alEscribir} />
          <span className="interruptor-pista" aria-hidden="true" />
        </label>

        <div className="botones-form">
          {onCancelar && (
            <button type="button" className="btn btn-contorno" onClick={onCancelar}>
              Cancelar
            </button>
          )}
          <button type="submit" className="btn btn-naranja" disabled={enviando}>
            {enviando ? 'Guardando…' : textoBoton}
          </button>
        </div>
      </form>

      <aside className="vista-previa">
        <p className="sobretitulo">Así se verá tu equipo</p>
        <EquipoCard equipo={vistaPrevia} comoEnlace={false} />
      </aside>
    </div>
  );
}
