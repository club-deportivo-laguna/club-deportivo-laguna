// Error con el formato del contrato: { error: { message, details } }
export class ApiError extends Error {
  constructor(message, status, details = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status; // 0 = no hubo conexión
    this.details = details; // { campo: 'mensaje' } solo en errores 400
  }
}
