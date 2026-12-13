/**
 * Creates an Error instance annotated with an HTTP status code and optional validation details.
 */
export function createHttpError(status, message, details) {
  const error = new Error(message);
  error.status = status;
  if (details !== undefined) {
    error.details = details;
  }
  return error;
}
