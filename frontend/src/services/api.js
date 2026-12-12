// FE-02 · Único lugar del frontend que llama al API.
// Ningún componente usa fetch directo: todos importan estas funciones.
// Contrato: docs/API.md
import * as mock from './mock.js';
import { ApiError } from './ApiError.js';

export { ApiError };

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const USAR_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const CLAVE_TOKEN = 'cdl_token';

// ---- Token guardado en el navegador (lo usa AuthContext en FE-08) ----
export const almacenSesion = {
  obtenerToken: () => localStorage.getItem(CLAVE_TOKEN),
  guardarToken: (token) => localStorage.setItem(CLAVE_TOKEN, token),
  borrar: () => localStorage.removeItem(CLAVE_TOKEN),
};

async function request(ruta, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = almacenSesion.obtenerToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${BASE_URL}${ruta}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor', 0);
  }

  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    throw new ApiError(
      datos?.error?.message || `Error ${respuesta.status}`,
      respuesta.status,
      datos?.error?.details || {}
    );
  }
  return datos;
}

// { disciplina: 'futbol', municipio: '' } -> '?disciplina=futbol'
function aQueryString(filtros = {}) {
  const params = new URLSearchParams();
  Object.entries(filtros).forEach(([clave, valor]) => {
    if (valor !== undefined && valor !== null && valor !== '') params.append(clave, valor);
  });
  const texto = params.toString();
  return texto ? `?${texto}` : '';
}

// ---- Catálogos ----
// Devuelve { disciplinas, municipios, categorias, ramas }, cada uno [{ value, label }]
export async function getCatalogos() {
  if (USAR_MOCK) return mock.getCatalogos();
  const respuesta = await request('/catalogos');
  return respuesta.data ?? respuesta;
}

// ---- Equipos ----
// Devuelve { data: [...], total }
export async function getEquipos(filtros) {
  if (USAR_MOCK) return mock.getEquipos(filtros);
  return request(`/equipos${aQueryString(filtros)}`);
}

// Devuelve el equipo
export async function getEquipo(id) {
  if (USAR_MOCK) return mock.getEquipo(id);
  const respuesta = await request(`/equipos/${id}`);
  return respuesta.data;
}

export async function crearEquipo(datos) {
  if (USAR_MOCK) return mock.crearEquipo(datos);
  const respuesta = await request('/equipos', { method: 'POST', body: datos });
  return respuesta.data;
}

export async function actualizarEquipo(id, datos) {
  if (USAR_MOCK) return mock.actualizarEquipo(id, datos);
  const respuesta = await request(`/equipos/${id}`, { method: 'PUT', body: datos });
  return respuesta.data;
}

export async function eliminarEquipo(id) {
  if (USAR_MOCK) return mock.eliminarEquipo(id);
  return request(`/equipos/${id}`, { method: 'DELETE' });
}

// ---- Autenticación ----
// registro y login devuelven { token, usuario: { id, nombre, email, rol } }
export async function registro({ nombre, email, password }) {
  if (USAR_MOCK) return mock.registro({ nombre, email, password });
  return request('/auth/registro', { method: 'POST', body: { nombre, email, password } });
}

export async function login({ email, password }) {
  if (USAR_MOCK) return mock.login({ email, password });
  return request('/auth/login', { method: 'POST', body: { email, password } });
}

export async function getMe() {
  if (USAR_MOCK) return mock.getMe();
  const respuesta = await request('/auth/me');
  return respuesta.usuario ?? respuesta.data ?? respuesta;
}
