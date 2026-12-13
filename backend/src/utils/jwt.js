import jwt from 'jsonwebtoken';

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET no está definida en las variables de entorno');
  }
  return secret;
}

/**
 * Signs a session JWT containing user id (sub) and role.
 */
export function signToken(usuario) {
  return jwt.sign(
    {
      sub: usuario._id.toString(),
      rol: usuario.rol,
    },
    getJwtSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h',
    }
  );
}

/**
 * Verifies a JWT signature and expiration against JWT_SECRET.
 */
export function verifyToken(token) {
  return jwt.verify(token, getJwtSecret());
}
