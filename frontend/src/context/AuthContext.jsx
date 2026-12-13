// FE-08 · Sesión del usuario para toda la app.
// Guarda el token en localStorage, lo valida con GET /api/auth/me al abrir
// la página y expone: usuario, esAdmin, puedeEditar(equipo), entrar, registrarse y salir.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { almacenSesion, getMe, login, onSesionExpirada, registro } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  // true mientras se revisa el token guardado; evita mandar a /login de más al recargar
  const [revisando, setRevisando] = useState(() => Boolean(almacenSesion.obtenerToken()));

  // Al abrir la app: si hay token, preguntar al API de quién es
  useEffect(() => {
    if (!almacenSesion.obtenerToken()) return;
    let activo = true;
    getMe()
      .then((u) => activo && setUsuario(u))
      .catch((err) => {
        // 401 = token vencido o inválido: se borra. Si el servidor no responde, se conserva.
        if (err.status === 401) almacenSesion.borrar();
        if (activo) setUsuario(null);
      })
      .finally(() => activo && setRevisando(false));
    return () => {
      activo = false;
    };
  }, []);

  // api.js avisa cuando una petición con token responde 401 (OPS-07)
  useEffect(() => {
    onSesionExpirada(() => {
      setUsuario(null);
      navigate('/login', {
        replace: true,
        state: { mensaje: 'Tu sesión expiró. Vuelve a entrar para continuar.' },
      });
    });
    return () => onSesionExpirada(() => {});
  }, [navigate]);

  const guardarSesion = useCallback(({ token, usuario: u }) => {
    almacenSesion.guardarToken(token);
    setUsuario(u);
    return u;
  }, []);

  const entrar = useCallback(
    async (email, password) => guardarSesion(await login({ email, password })),
    [guardarSesion]
  );

  const registrarse = useCallback(
    async (nombre, email, password) => guardarSesion(await registro({ nombre, email, password })),
    [guardarSesion]
  );

  const salir = useCallback(() => {
    almacenSesion.borrar();
    setUsuario(null);
  }, []);

  const valor = useMemo(() => {
    const esAdmin = usuario?.rol === 'admin';
    return {
      usuario,
      revisando,
      esAdmin,
      // Igual que el backend: puede editar el admin o quien lo registró
      puedeEditar: (equipo) =>
        Boolean(usuario) && (esAdmin || (equipo?.creadoPor?._id ?? equipo?.creadoPor) === usuario.id),
      entrar,
      registrarse,
      salir,
    };
  }, [usuario, revisando, entrar, registrarse, salir]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
