import { Router } from "express";
import { createUser } from "../controllers/users.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Solo un usuario autenticado puede dar de alta a otros usuarios.
// Si fuera público, cualquiera podría registrarse y modificar el catálogo.
router.post("/create", authenticate, createUser);

export default router;
