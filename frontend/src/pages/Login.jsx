// FE-07 · Iniciar sesión con POST /api/auth/login.
// Al entrar regresa a la página que pidió la sesión (state.desde) o al listado.
import useTitulo from '../hooks/useTitulo.js';
import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import PanelAuth from '../components/PanelAuth.jsx';
import CampoPassword from '../components/CampoPassword.jsx';

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  useTitulo('Entrar');
  const { usuario, entrar } = useAuth();
  const location = useLocation();
  const desde = location.state?.desde || '/equipos';

  const [form, setForm] = useState({ email: '', password: '' });
  const [errores, setErrores] = useState({});
  const [errorGeneral, setErrorGeneral] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Ya con sesión (o recién entrando): a donde iba
  if (usuario) return <Navigate to={desde} replace />;

  const alEscribir = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrores((er) => ({ ...er, [name]: undefined }));
  };

  const validar = () => {
    const er = {};
    if (!form.email.trim()) er.email = 'Escribe tu correo.';
    else if (!EMAIL_VALIDO.test(form.email.trim())) er.email = 'Ese correo no parece válido.';
    if (!form.password) er.password = 'Escribe tu contraseña.';
    return er;
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErrorGeneral('');
    const er = validar();
    setErrores(er);
    if (Object.keys(er).length) return;

    setEnviando(true);
    try {
      await entrar(form.email.trim(), form.password);
      // El <Navigate> de arriba hace la redirección en cuanto hay usuario
    } catch (err) {
      setErrores(err.details || {});
      setErrorGeneral(err.status === 401 ? 'Correo o contraseña incorrectos.' : err.message);
      setEnviando(false);
    }
  };

  return (
    <div className="contenedor pagina-auth">
      <PanelAuth
        titulo="Vuelve"
        acento="a la cancha"
        puntos={['Registra y edita tus equipos', 'Marca cuando busques jugadores', 'Gratis para toda la Laguna']}
      />
      <section className="lado-form-auth">
        {location.state?.mensaje && (
          <p className="aviso-exito" role="status">
            {location.state.mensaje}
          </p>
        )}
        <form className="tarjeta tarjeta-grande formulario form-auth" onSubmit={enviar} noValidate>
          <h2 className="titulo-form-auth">Entrar</h2>
          {errorGeneral && (
            <div className="alerta-error" role="alert">
              {errorGeneral}
            </div>
          )}
          <label className={`campo ${errores.email ? 'campo-error' : ''}`}>
            Correo
            <input
              type="email"
              name="email"
              autoComplete="email"
              value={form.email}
              onChange={alEscribir}
              aria-invalid={Boolean(errores.email)}
              aria-describedby={errores.email ? 'error-email' : undefined}
            />
            {errores.email && (
              <span className="mensaje-error" id="error-email">
                {errores.email}
              </span>
            )}
          </label>
          <CampoPassword
            etiqueta="Contraseña"
            name="password"
            autoComplete="current-password"
            value={form.password}
            onChange={alEscribir}
            error={errores.password}
          />
          <button type="submit" className="btn btn-naranja" disabled={enviando}>
            {enviando ? 'Entrando…' : 'Entrar'}
          </button>
          <p className="pie-form-auth">
            ¿No tienes cuenta?{' '}
            <Link to="/registro" state={location.state?.desde ? { desde: location.state.desde } : undefined}>
              Regístrate gratis
            </Link>
          </p>
        </form>
      </section>
    </div>
  );
}
