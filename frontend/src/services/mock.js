// Datos de prueba para trabajar mientras el backend no tiene el CRUD.
// Se activan con VITE_USE_MOCK=true en frontend/.env
// Responden con las mismas formas que docs/API.md, para que cambiar al API real
// sea solo poner VITE_USE_MOCK=false.
import { ApiError } from './ApiError.js';

const ESCENARIO = import.meta.env.VITE_MOCK_ESCENARIO || 'normal'; // normal | vacio | error
const RETRASO_MS = 600;

const esperar = (ms = RETRASO_MS) => new Promise((resolver) => setTimeout(resolver, ms));

const CATALOGOS = {
  disciplinas: [
    { value: 'futbol', label: 'Fútbol' },
    { value: 'futbol_rapido', label: 'Fútbol rápido' },
    { value: 'basquetbol', label: 'Básquetbol' },
    { value: 'voleibol', label: 'Voleibol' },
    { value: 'beisbol', label: 'Béisbol' },
    { value: 'softbol', label: 'Softbol' },
  ],
  municipios: [
    { value: 'torreon', label: 'Torreón' },
    { value: 'gomez_palacio', label: 'Gómez Palacio' },
    { value: 'lerdo', label: 'Lerdo' },
    { value: 'matamoros', label: 'Matamoros' },
    { value: 'san_pedro', label: 'San Pedro' },
    { value: 'francisco_i_madero', label: 'Francisco I. Madero' },
    { value: 'viesca', label: 'Viesca' },
  ],
  categorias: [
    { value: 'infantil', label: 'Infantil' },
    { value: 'juvenil', label: 'Juvenil' },
    { value: 'libre', label: 'Libre' },
    { value: 'veteranos', label: 'Veteranos' },
  ],
  ramas: [
    { value: 'varonil', label: 'Varonil' },
    { value: 'femenil', label: 'Femenil' },
    { value: 'mixto', label: 'Mixto' },
  ],
};

// Cuentas de prueba (contraseña de las dos: 123456)
const USUARIO_ADMIN = { id: 'u1', nombre: 'Administrador', email: 'admin@prueba.mx', rol: 'admin' };
const USUARIO_NORMAL = { id: 'u2', nombre: 'Ana López', email: 'ana@prueba.mx', rol: 'usuario' };
const PASSWORD_PRUEBA = '123456';
const ANA = { _id: USUARIO_NORMAL.id, nombre: USUARIO_NORMAL.nombre };

let equipos = [
  { _id: 'e1', nombre: 'Halcones Torreón Jardín', disciplina: 'futbol', municipio: 'torreon', categoria: 'libre', rama: 'varonil', sede: 'Unidad Deportiva Torreón', entrenador: 'Ramiro Esparza', telefono: '8711234567', integrantes: 22, fundadoEn: 2015, descripcion: 'Liga dominical. Buscamos defensa central y portero.', buscaJugadores: true },
  { _id: 'e2', nombre: 'Leonas de la Moderna', disciplina: 'futbol', municipio: 'torreon', categoria: 'libre', rama: 'femenil', sede: 'Unidad Deportiva Moderna', integrantes: 16, buscaJugadores: true, creadoPor: ANA },
  { _id: 'e3', nombre: 'Deportivo Nazas', disciplina: 'futbol', municipio: 'torreon', categoria: 'juvenil', rama: 'varonil', sede: 'Bosque Venustiano Carranza', integrantes: 18 },
  { _id: 'e4', nombre: 'Algodoneros Veteranos', disciplina: 'beisbol', municipio: 'gomez_palacio', categoria: 'veteranos', rama: 'varonil', sede: 'Parque Morelos', entrenador: 'Jesús Montelongo', integrantes: 20, fundadoEn: 1998 },
  { _id: 'e5', nombre: 'Guerreras del Tec', disciplina: 'voleibol', municipio: 'torreon', categoria: 'juvenil', rama: 'femenil', sede: 'Gimnasio del Tecnológico de la Laguna', integrantes: 12, buscaJugadores: true, creadoPor: ANA },
  { _id: 'e6', nombre: 'Real Lerdo', disciplina: 'futbol_rapido', municipio: 'lerdo', categoria: 'libre', rama: 'mixto', sede: 'Canchas del Parque Victoria', telefono: '8711112233', integrantes: 10 },
  { _id: 'e7', nombre: 'Coyotes Básquet', disciplina: 'basquetbol', municipio: 'gomez_palacio', categoria: 'juvenil', rama: 'varonil', sede: 'Gimnasio Centenario', integrantes: 14 },
  { _id: 'e8', nombre: 'Matamoros Softbol', disciplina: 'softbol', municipio: 'matamoros', categoria: 'libre', rama: 'femenil', sede: 'Campo Deportivo Matamoros', integrantes: 16, buscaJugadores: true },
].map((equipo, i) => ({
  creadoPor: { _id: USUARIO_ADMIN.id, nombre: USUARIO_ADMIN.nombre },
  createdAt: new Date(2026, 11, 10 - i).toISOString(),
  ...equipo,
}));

function revisarEscenario() {
  if (ESCENARIO === 'error') throw new ApiError('No se pudo conectar con el servidor', 0);
}

export async function getCatalogos() {
  await esperar(200);
  return CATALOGOS;
}

export async function getEquipos(filtros = {}) {
  await esperar();
  revisarEscenario();
  if (ESCENARIO === 'vacio') return { data: [], total: 0 };

  const { disciplina, municipio, categoria, rama, q, buscaJugadores } = filtros;
  const lista = equipos.filter(
    (e) =>
      (!disciplina || e.disciplina === disciplina) &&
      (!municipio || e.municipio === municipio) &&
      (!categoria || e.categoria === categoria) &&
      (!rama || e.rama === rama) &&
      (!q || e.nombre.toLowerCase().includes(String(q).toLowerCase())) &&
      (buscaJugadores !== 'true' || e.buscaJugadores === true)
  );
  return { data: lista, total: lista.length };
}

export async function getEquipo(id) {
  await esperar();
  revisarEscenario();
  const equipo = equipos.find((e) => e._id === id);
  if (!equipo) throw new ApiError('Equipo no encontrado', 404);
  return equipo;
}

// ---- Sesión simulada ----
// El token de prueba guarda al usuario dentro, así sobrevive a recargar la página.
const crearToken = (usuario) => `mock.${encodeURIComponent(JSON.stringify(usuario))}`;
let cuentasNuevas = []; // registradas en esta pestaña: { ...usuario, password }

function usuarioDelToken() {
  let token = null;
  try {
    token = localStorage.getItem('cdl_token');
  } catch {
    /* sin almacenamiento */
  }
  if (!token?.startsWith('mock.')) return null;
  try {
    return JSON.parse(decodeURIComponent(token.slice(5)));
  } catch {
    return null;
  }
}

// Igual que requireAuth del backend
function exigirSesion() {
  const usuario = usuarioDelToken();
  if (!usuario) throw new ApiError('Token de autenticación requerido', 401);
  return usuario;
}

export async function crearEquipo(datos) {
  await esperar();
  const usuario = exigirSesion();
  const nuevo = {
    ...datos,
    _id: `e${Date.now()}`,
    creadoPor: { _id: usuario.id, nombre: usuario.nombre },
    createdAt: new Date().toISOString(),
  };
  equipos = [nuevo, ...equipos];
  return nuevo;
}

export async function actualizarEquipo(id, datos) {
  await esperar();
  const usuario = exigirSesion();
  const actual = equipos.find((e) => e._id === id);
  if (!actual) throw new ApiError('Equipo no encontrado', 404);
  if (usuario.rol !== 'admin' && actual.creadoPor?._id !== usuario.id) {
    throw new ApiError('No tienes permiso para editar este equipo', 403);
  }
  const actualizado = { ...actual, ...datos };
  equipos = equipos.map((e) => (e._id === id ? actualizado : e));
  return actualizado;
}

export async function eliminarEquipo(id) {
  await esperar();
  const usuario = exigirSesion();
  if (usuario.rol !== 'admin') throw new ApiError('Acceso denegado: se requiere rol de administrador', 403);
  if (!equipos.some((e) => e._id === id)) throw new ApiError('Equipo no encontrado', 404);
  equipos = equipos.filter((e) => e._id !== id);
  return { message: 'Equipo eliminado' };
}

// Entra con admin@prueba.mx o ana@prueba.mx (contraseña 123456),
// o con una cuenta creada en Registro.
export async function login({ email, password }) {
  await esperar();
  const correo = (email || '').trim().toLowerCase();
  const details = {};
  if (!correo) details.email = 'El correo electrónico es obligatorio';
  if (!password) details.password = 'La contraseña es obligatoria';
  if (Object.keys(details).length) throw new ApiError('Datos de entrada inválidos', 400, details);

  const fijas = [USUARIO_ADMIN, USUARIO_NORMAL].map((u) => ({ ...u, password: PASSWORD_PRUEBA }));
  const cuenta = [...fijas, ...cuentasNuevas].find((u) => u.email === correo && u.password === password);
  if (!cuenta) throw new ApiError('Credenciales inválidas', 401);
  const { password: _omitida, ...usuario } = cuenta;
  return { token: crearToken(usuario), usuario };
}

export async function registro({ nombre, email, password }) {
  await esperar();
  const correo = (email || '').trim().toLowerCase();
  const usados = [USUARIO_ADMIN.email, USUARIO_NORMAL.email, ...cuentasNuevas.map((u) => u.email)];
  if (usados.includes(correo)) throw new ApiError('El correo electrónico ya está registrado', 409);
  const usuario = { id: `u${Date.now()}`, nombre: nombre.trim(), email: correo, rol: 'usuario' };
  cuentasNuevas = [...cuentasNuevas, { ...usuario, password }];
  return { token: crearToken(usuario), usuario };
}

export async function getMe() {
  await esperar(200);
  const usuario = usuarioDelToken();
  if (!usuario) throw new ApiError('Token inválido o expirado', 401);
  return usuario;
}
