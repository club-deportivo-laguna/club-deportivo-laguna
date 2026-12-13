/**
 * OPS-06 · CORS
 * Orígenes permitidos desde CORS_ORIGIN (uno o varios separados por coma).
 *   Local:      CORS_ORIGIN=http://localhost:5173
 *   Producción: CORS_ORIGIN=http://129.80.242.131
 * En producción el front y el API comparten origen gracias al proxy de Nginx,
 * así que CORS solo entra en juego en desarrollo (Vite en :5173 → API en :4000).
 */
export function parseOrigins(value = '') {
  return value
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

export function buildCorsOptions(value = process.env.CORS_ORIGIN) {
  const allowed = parseOrigins(value);

  return {
    origin(origin, callback) {
      // Sin cabecera Origin: curl, Postman o peticiones del mismo origen.
      if (!origin) return callback(null, true);
      // Origen no permitido: no se envían cabeceras CORS y el navegador bloquea.
      return callback(null, allowed.includes(origin));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 600,
  };
}
