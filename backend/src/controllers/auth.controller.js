import Usuario, { formatUsuario } from '../models/Usuario.js';
import { createHttpError } from '../utils/httpError.js';
import { signToken } from '../utils/jwt.js';

/**
 * Registers a new user account (always with rol="usuario") and returns a JWT session.
 */
export async function registrar(req, res, next) {
  try {
    const { nombre, email, password } = req.body || {};

    if (typeof email === 'string' && email.trim() !== '') {
      const existente = await Usuario.findOne({
        email: email.trim().toLowerCase(),
      });
      if (existente) {
        throw createHttpError(409, 'El correo electrónico ya está registrado');
      }
    }

    const usuario = await Usuario.create({
      nombre,
      email,
      password,
      rol: 'usuario',
    });

    const token = signToken(usuario);
    res.status(201).json({
      token,
      usuario: formatUsuario(usuario),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Authenticates an existing user by email and password and returns a JWT session.
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    const details = {};

    if (typeof email !== 'string' || email.trim() === '') {
      details.email = 'El correo electrónico es obligatorio';
    }
    if (typeof password !== 'string' || password === '') {
      details.password = 'La contraseña es obligatoria';
    }
    if (Object.keys(details).length > 0) {
      throw createHttpError(400, 'Datos de entrada inválidos', details);
    }

    const usuario = await Usuario.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!usuario || !(await usuario.compararPassword(password))) {
      throw createHttpError(401, 'Credenciales inválidas');
    }

    const token = signToken(usuario);
    res.json({
      token,
      usuario: formatUsuario(usuario),
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Returns the authenticated user's profile from req.user.
 */
export function obtenerMe(req, res) {
  res.json({ usuario: req.user });
}
