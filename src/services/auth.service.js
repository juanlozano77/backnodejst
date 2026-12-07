import jwt from "jsonwebtoken";
import { HttpError } from "../utils/httpError.js";

// Usuario habilitado para administrar productos, definido en variables de entorno
// (nunca se guardan credenciales en el código).
const getAdmin = () => ({
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
});

export const login = (body) => {
  const { email, password } = body || {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new HttpError(400, "Debe enviar 'email' y 'password'");
  }

  const admin = getAdmin();
  if (!admin.email || !admin.password || !process.env.JWT_SECRET) {
    throw new HttpError(500, "El servidor no tiene configuradas las credenciales");
  }

  if (email !== admin.email || password !== admin.password) {
    throw new HttpError(401, "Credenciales inválidas");
  }

  const token = jwt.sign({ email, role: "admin" }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });

  return { token, type: "Bearer", expiresIn: process.env.JWT_EXPIRES_IN || "1h" };
};

export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
