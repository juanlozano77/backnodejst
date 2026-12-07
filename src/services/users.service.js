import * as User from "../models/user.model.js";
import { hashPassword } from "../utils/password.js";
import { HttpError } from "../utils/httpError.js";

export const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Quita la contraseña antes de devolver un usuario
const publicUser = ({ password, ...user }) => user;

export const register = async (body) => {
  const { username, email, password } = body || {};
  const errors = [];

  if (typeof username !== "string" || username.trim() === "") errors.push("'username' es obligatorio");
  if (!isValidEmail(email)) errors.push("'email' no es válido");
  if (typeof password !== "string" || password.length < 6) {
    errors.push("'password' es obligatorio y debe tener al menos 6 caracteres");
  }
  if (errors.length) throw new HttpError(400, "Datos de usuario inválidos", errors);

  const normalizedEmail = email.trim().toLowerCase();
  if (await User.getUserByEmail(normalizedEmail)) {
    throw new HttpError(400, "Ya existe un usuario registrado con ese email");
  }

  const user = await User.createUser({
    username: username.trim(),
    email: normalizedEmail,
    password: await hashPassword(password),
    role: "user",
    createdAt: new Date().toISOString(),
  });
  return publicUser(user);
};
