// 404 para cualquier ruta no definida
export const notFound = (req, res) => {
  res.status(404).json({
    error: "Ruta no encontrada",
    path: req.originalUrl,
    method: req.method,
  });
};

// Manejador central de errores
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
  // JSON mal formado en el body (lo lanza body-parser)
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El cuerpo de la petición no es un JSON válido" });
  }

  const status = err.status && err.status < 600 ? err.status : 500;

  if (status >= 500) console.error(err);

  res.status(status).json({
    error: status === 500 && !err.status ? "Error interno del servidor" : err.message,
    ...(err.details ? { details: err.details } : {}),
  });
};
