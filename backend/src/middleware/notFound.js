/**
 * Handles requests to undefined API routes with a JSON 404 response.
 */
export function notFound(req, res) {
  res.status(404).json({
    error: {
      message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    },
  });
}
