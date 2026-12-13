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

const USUARIO_ADMIN = { id: 'u1', nombre: 'Administrador', email: 'admin@prueba.mx', rol: 'admin' };
const USUARIO_NORMAL = { id: 'u2', nombre: 'Ana López', email: 'ana@prueba.mx', rol: 'usuario' };

let equipos = [
  { _id: 'e1', nombre: 'Halcones Torreón Jardín', disciplina: 'futbol', municipio: 'torreon', categoria: 'libre', rama: 'varonil', sede: 'Unidad Deportiva Torreón', entrenador: 'Ramiro Esparza', telefono: '8711234567', integrantes: 22, fundadoEn: 2015, descripcion: 'Liga dominical. Buscamos defensa central y portero.', buscaJugadores: true },
  { _id: 'e2', nombre: 'Leonas de la Moderna', disciplina: 'futbol', municipio: 'torreon', categoria: 'libre', rama: 'femenil', sede: 'Unidad Deportiva Moderna', integrantes: 16, buscaJugadores: true },
  { _id: 'e3', nombre: 'Deportivo Nazas', disciplina: 'futbol', municipio: 'torreon', categoria: 'juvenil', rama: 'varonil', sede: 'Bosque Venustiano Carranza', integrantes: 18 },
  { _id: 'e4', nombre: 'Algodoneros Veteranos', disciplina: 'beisbol', municipio: 'gomez_palacio', categoria: 'veteranos', rama: 'varonil', sede: 'Parque Morelos', entrenador: 'Jesús Montelongo', integrantes: 20, fundadoEn: 1998 },
  { _id: 'e5', nombre: 'Guerreras del Tec', disciplina: 'voleibol', municipio: 'torreon', categoria: 'juvenil', rama: 'femenil', sede: 'Gimnasio del Tecnológico de la Laguna', integrantes: 12, buscaJugadores: true },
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

export async function crearEquipo(datos) {
  await esperar();
  const nuevo = {
    ...datos,
    _id: `e${Date.now()}`,
    creadoPor: { _id: USUARIO_NORMAL.id, nombre: USUARIO_NORMAL.nombre },
    createdAt: new Date().toISOString(),
  };
  equipos = [nuevo, ...equipos];
  return nuevo;
}

export async function actualizarEquipo(id, datos) {
  await esperar();
  const actual = await getEquipo(id);
  const actualizado = { ...actual, ...datos };
  equipos = equipos.map((e) => (e._id === id ? actualizado : e));
  return actualizado;
}

export async function eliminarEquipo(id) {
  await esperar();
  equipos = equipos.filter((e) => e._id !== id);
  return { message: 'Equipo eliminado' };
}

// Con el mock: cualquier correo que empiece con "admin" entra como admin.
export async function login({ email }) {
  await esperar();
  const usuario = email.startsWith('admin') ? USUARIO_ADMIN : { ...USUARIO_NORMAL, email };
  return { token: `mock-${usuario.rol}`, usuario };
}

export async function registro({ nombre, email }) {
  await esperar();
  return { token: 'mock-usuario', usuario: { ...USUARIO_NORMAL, nombre, email } };
}

export async function getMe() {
  await esperar(200);
  const token = localStorage.getItem('cdl_token');
  if (!token) throw new ApiError('Sesión no válida', 401);
  return token === 'mock-admin' ? USUARIO_ADMIN : USUARIO_NORMAL;
}
