import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt);

// Las contraseñas nunca se guardan en texto plano: se guarda "salt:hash".
export const hashPassword = async (password) => {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptAsync(password, salt, 64);
  return `${salt}:${hash.toString("hex")}`;
};

export const verifyPassword = async (password, stored) => {
  const [salt, hashHex] = String(stored).split(":");
  if (!salt || !hashHex) return false;
  const hash = await scryptAsync(password, salt, 64);
  const expected = Buffer.from(hashHex, "hex");
  return expected.length === hash.length && timingSafeEqual(expected, hash);
};
