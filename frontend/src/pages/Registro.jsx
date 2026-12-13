// FE-07 · Crear cuenta con POST /api/auth/registro.
// Mismas reglas que el modelo Usuario: nombre 2–60, correo válido, contraseña de 6+.
// El registro público siempre crea rol "usuario" (lo decide el backend).
import useTitulo from '../hooks/useTitulo.js';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PanelAuth from '../components/PanelAuth.jsx';
import CampoPassword from '../components/CampoPassword.jsx';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VACIO = { nombre: '', email: '', password: '', confirmar: '' };

export function validarRegistro(form) {
  const er = {};
  const nombre = form.nombre.trim();
  if (!nombre) er.nombre = 'Escribe tu nombre.';
  else if (nombre.length < 2 || nombre.length > 60) er.nombre = 'Entre 2 y 60 caracteres.';
  if (!form.email.trim()) er.email = 'Escribe tu correo.';
  else if (!EMAIL_VALIDO.test(form.email.trim())) er.email = 'Ese correo no parece válido.';
  if (form.password.length < 6) er.password = 'Mínimo 6 caracteres.';
  if (!form.confirmar) er.confirmar = 'Repite tu contraseña.';
  else if (form.confirmar !== form.password) er.confirmar = 'No coinciden.';
  return er;
}

export default function Registro() {
  useTitulo('Crear cuenta');
  const { usuario, registrarse } = useAuth();
  const location = useLocation();
  const desde = location.state?.desde || '/equipos/nuevo';

  const [form, setForm] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Con la cuenta creada ya hay sesión: directo a registrar su equipo
  if (usuario) return <Navigate to={desde} replace />;

  const alEscribir = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrores((er) => ({ ...er, [name]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErrorGeneral('');
    const er = validarRegistro(form);
    setErrores(er);
    if (Object.keys(er).length) return;

    setEnviando(true);
    try {
      await registrarse(form.nombre.trim(), form.email.trim(), form.password);
    } catch (err) {
      if (err.status === 409) {
        setErrores({ email: 'Ya existe una cuenta con ese correo.' });
      } else {
        setErrores(err.details || {});
        setErrorGeneral(err.message);
      }
      setEnviando(false);
    }
  };

  const campoTexto = (name, etiqueta, props = {}) => (
    <label className={`campo ${errores[name] ? 'campo-error' : ''}`}>
      {etiqueta}
      <input
        name={name}
        value={form[name]}
        onChange={alEscribir}
        aria-invalid={Boolean(errores[name])}
        aria-describedby={errores[name] ? `error-${name}` : undefined}
        {...props}
      />
      {errores[name] && (
        <span className="mensaje-error" id={`error-${name}`}>
          {errores[name]}
        </span>
      )}
    </label>
  );

  return (
    <div className="contenedor pagina-auth">
      <PanelAuth
        titulo="Arma"
        acento="tu equipo"
        texto="Crea tu cuenta en un minuto y registra a tu equipo para que los jugadores de la Laguna lo encuentren."
      />
      <section className="lado-form-auth">
        <form className="tarjeta tarjeta-grande formulario form-auth" onSubmit={enviar} noValidate>
          <h2 className="titulo-form-auth">Crear cuenta</h2>
          {errorGeneral && (
            <div className="alerta-error" role="alert">
              {errorGeneral}
            </div>
          )}
          {campoTexto('nombre', 'Nombre', { autoComplete: 'name', maxLength: 60 })}
          {campoTexto('email', 'Correo', { type: 'email', autoComplete: 'email' })}
          <CampoPassword
            etiqueta="Contraseña"
            name="password"
            autoComplete="new-password"
            value={form.password}
            onChange={alEscribir}
            error={errores.password}
            ayuda="Mínimo 6 caracteres."
          />
          <CampoPassword
            etiqueta="Repite la contraseña"
            name="confirmar"
            autoComplete="new-password"
            value={form.confirmar}
            onChange={alEscribir}
            error={errores.confirmar}
          />
          <button type="submit" className="btn btn-naranja" disabled={enviando}>
            {enviando ? 'Creando cuenta…' : 'Crear mi cuenta'}
          </button>
          <p className="pie-form-auth">
            ¿Ya tienes cuenta?{' '}
            <Link to="/login" state={location.state?.desde ? { desde: location.state.desde } : undefined}>
              Entrar
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
