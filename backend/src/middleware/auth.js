import Usuario, { formatUsuario } from '../models/Usuario.js';
import { createHttpError } from '../utils/httpError.js';
import { verifyToken } from '../utils/jwt.js';

/**
 * Validates the Authorization Bearer JWT and attaches req.user.
 */
export async function requireAuth(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    const match =
      typeof authHeader === 'string'
        ? authHeader.match(/^Bearer\s+(.+)$/i)
        : null;

    if (!match) {
      return next(createHttpError(401, 'Token de autenticación requerido'));
    }

    let payload;
    try {
      payload = verifyToken(match[1].trim());
    } catch (err) {
      if (
        err.name === 'JsonWebTokenError' ||
        err.name === 'TokenExpiredError' ||
        err.name === 'NotBeforeError'
      ) {
        return next(createHttpError(401, 'Token inválido o expirado'));
      }
      throw err;
    }

    const usuario = await Usuario.findById(payload.sub);
    if (!usuario) {
      return next(createHttpError(401, 'Token inválido o expirado'));
    }

    req.user = formatUsuario(usuario);
    return next();
  } catch (err) {
    return next(err);
  }
}

/**
 * Ensures the authenticated user holds the admin role.
 */
export function requireAdmin(req, _res, next) {
  if (!req.user) {
    return next(createHttpError(401, 'Token de autenticación requerido'));
  }

  if (req.user.rol !== 'admin') {
    return next(
      createHttpError(403, 'Acceso denegado: se requiere rol de administrador')
    );
  }

  return next();
}
