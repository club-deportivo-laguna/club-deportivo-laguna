import mongoose from 'mongoose';
import Equipo from '../models/Equipo.js';
import { createHttpError } from '../utils/httpError.js';

const ALLOWED_FIELDS = [
  'nombre',
  'disciplina',
  'municipio',
  'categoria',
  'rama',
  'sede',
  'entrenador',
  'telefono',
  'integrantes',
  'fundadoEn',
  'descripcion',
  'buscaJugadores',
];

function pickEquipoFields(body = {}) {
  const payload = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
}

const FILTER_EQUAL_FIELDS = ['disciplina', 'municipio', 'categoria', 'rama'];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildEquiposFilter(query = {}) {
  const filtro = {};

  for (const field of FILTER_EQUAL_FIELDS) {
    if (typeof query[field] === 'string' && query[field].trim() !== '') {
      filtro[field] = query[field].trim();
    }
  }

  if (typeof query.q === 'string' && query.q.trim() !== '') {
    filtro.nombre = new RegExp(escapeRegex(query.q.trim()), 'i');
  }

  if (
    typeof query.buscaJugadores === 'string' &&
    query.buscaJugadores.trim().toLowerCase() === 'true'
  ) {
    filtro.buscaJugadores = true;
  }

  return filtro;
}

/**
 * Lists teams matching optional query string filters, ordered from newest to oldest.
 */
export async function listarEquipos(req, res, next) {
  try {
    const filtro = buildEquiposFilter(req.query);
    const equipos = await Equipo.find(filtro).sort({ createdAt: -1 });
    res.json({
      data: equipos,
      total: equipos.length,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Retrieves a single team by its ObjectId.
 */
export async function obtenerEquipo(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createHttpError(400, 'ID de equipo inválido');
    }

    let query = Equipo.findById(req.params.id);
    if (mongoose.models.Usuario) {
      query = query.populate('creadoPor', 'nombre');
    }

    const equipo = await query;
    if (!equipo) {
      throw createHttpError(404, 'Equipo no encontrado');
    }

    res.json({ data: equipo });
  } catch (err) {
    next(err);
  }
}

/**
 * Creates a new team from validated body fields.
 */
export async function crearEquipo(req, res, next) {
  try {
    const payload = pickEquipoFields(req.body);
    if (req.user?.id) {
      payload.creadoPor = req.user.id;
    }

    const equipo = await Equipo.create(payload);
    res.status(201).json({ data: equipo });
  } catch (err) {
    next(err);
  }
}

/**
 * Updates an existing team by its ObjectId.
 */
export async function actualizarEquipo(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createHttpError(400, 'ID de equipo inválido');
    }

    const equipo = await Equipo.findById(req.params.id);
    if (!equipo) {
      throw createHttpError(404, 'Equipo no encontrado');
    }

    const esAdmin = req.user.rol === 'admin';
    const esCreador =
      equipo.creadoPor && equipo.creadoPor.toString() === req.user.id;
    if (!esAdmin && !esCreador) {
      throw createHttpError(403, 'No tienes permiso para editar este equipo');
    }

    Object.assign(equipo, pickEquipoFields(req.body));
    await equipo.save();

    res.json({ data: equipo });
  } catch (err) {
    next(err);
  }
}

/**
 * Deletes a team by its ObjectId.
 */
export async function eliminarEquipo(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      throw createHttpError(400, 'ID de equipo inválido');
    }

    const equipo = await Equipo.findByIdAndDelete(req.params.id);
    if (!equipo) {
      throw createHttpError(404, 'Equipo no encontrado');
    }

    res.json({ message: 'Equipo eliminado' });
  } catch (err) {
    next(err);
  }
}
