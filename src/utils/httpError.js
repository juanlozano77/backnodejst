// Error con código de estado HTTP, para que el middleware de errores
// responda con el status correcto (400, 401, 403, 404, 500...).
export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

// Si Firestore no responde en el tiempo indicado, rechaza con un error 500.
export function withTimeout(promise, ms = Number(process.env.DB_TIMEOUT_MS) || 8000) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new HttpError(500, "El servicio de datos no responde")),
      ms
    );
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
