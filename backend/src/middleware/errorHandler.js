/**
 * Centralized Express error handler conforming to docs/API.md §1.
 */
export function errorHandler(err, req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: {
        message: 'El cuerpo de la petición no es un JSON válido',
      },
    });
  }

  if (err.name === 'ValidationError') {
    const details = {};
    for (const [key, fieldErr] of Object.entries(err.errors || {})) {
      details[key] =
        fieldErr.name === 'CastError'
          ? `Valor inválido para "${key}"`
          : fieldErr.message;
    }

    return res.status(400).json({
      error: {
        message: 'Datos de entrada inválidos',
        details,
      },
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      error: {
        message:
          err.path === '_id'
            ? 'ID con formato inválido'
            : `Valor inválido para "${err.path}"`,
      },
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue || {})[0];
    return res.status(409).json({
      error: {
        message: field
          ? `El valor de "${field}" ya está registrado`
          : 'El recurso ya existe',
      },
    });
  }

  if (err.status >= 400 && err.status < 500) {
    const errorBody =
      err.status === 400 && err.details
        ? { message: err.message, details: err.details }
        : { message: err.message };

    return res.status(err.status).json({ error: errorBody });
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }

  return res.status(500).json({
    error: {
      message: 'Error interno del servidor',
    },
  });
}
