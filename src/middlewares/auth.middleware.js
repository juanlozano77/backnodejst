import { verifyToken } from "../services/auth.service.js";
import { HttpError } from "../utils/httpError.js";

// Exige un header "Authorization: Bearer <token>" válido.
// 401 -> no se envió token (no autenticado)
// 403 -> el token es inválido o expiró (acceso denegado)
export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(new HttpError(401, "Se requiere un token de acceso (Bearer)"));
  }

  const token = header.slice(7).trim();
  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    const message =
      err.name === "TokenExpiredError" ? "El token expiró" : "Token inválido";
    next(new HttpError(403, message));
  }
};
