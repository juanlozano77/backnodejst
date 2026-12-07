import jwt from "jsonwebtoken";
import { HttpError } from "../utils/httpError.js";
import { getUserByEmail } from "../models/user.model.js";
import { verifyPassword } from "../utils/password.js";
import { isValidEmail } from "./users.service.js";

const signToken = (payload) => {
  const expiresIn = process.env.JWT_EXPIRES_IN || "1h";
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn });
  return { token, type: "Bearer", expiresIn, user: payload };
};

// Login en dos niveles:
// 1) el administrador definido en variables de entorno (ADMIN_EMAIL / ADMIN_PASSWORD)
// 2) los usuarios registrados en la colección "users" de Firestore
export const login = async (body) => {
  const { email, password } = body || {};

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    throw new HttpError(400, "Debe enviar 'email' y 'password'");
  }
  if (!isValidEmail(email)) throw new HttpError(400, "Email no válido");
  if (!process.env.JWT_SECRET) {
    throw new HttpError(500, "El servidor no tiene configuradas las credenciales");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (adminEmail && normalizedEmail === adminEmail) {
    if (password !== process.env.ADMIN_PASSWORD) throw new HttpError(401, "Credenciales inválidas");
    return signToken({ email: normalizedEmail, username: "admin", role: "admin" });
  }

  const user = await getUserByEmail(normalizedEmail);
  if (!user || !(await verifyPassword(password, user.password))) {
    throw new HttpError(401, "Credenciales inválidas");
  }
  return signToken({ id: user.id, email: user.email, username: user.username, role: user.role || "user" });
};

export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);
