import "dotenv/config";
import express from "express";
import cors from "cors";
import bodyParser from "body-parser";

import productsRouter from "./src/routes/products.routes.js";
import authRouter from "./src/routes/auth.routes.js";
import usersRouter from "./src/routes/users.routes.js";
import { notFound, errorHandler } from "./src/middlewares/error.middleware.js";
import { homePage } from "./src/views/home.js";

const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares globales ---
// CORS: por defecto acepta cualquier origen; en producción se puede limitar
// con CORS_ORIGIN (una o varias URLs separadas por coma).
const allowedOrigins = process.env.CORS_ORIGIN?.split(",").map((o) => o.trim()).filter(Boolean);
app.use(
  cors({
    origin: allowedOrigins?.length ? allowedOrigins : "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(bodyParser.json()); // interpreta body en formato JSON

// --- Panel web para probar la API desde el navegador ---
app.get("/", (req, res) => {
  res.type("html").send(homePage);
});

// --- Estado de la API (útil para verificar el despliegue) ---
app.get("/api", (req, res) => {
  res.json({
    message: "API de productos TechLab funcionando",
    endpoints: {
      login: "POST /auth/login",
      products: "GET /api/products",
      users: "POST /api/users/create",
    },
  });
});

// --- Rutas ---
app.use("/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/users", usersRouter);

// --- Rutas desconocidas (404) y manejo centralizado de errores ---
app.use(notFound);
app.use(errorHandler);

// En Vercel la app se exporta como función serverless; localmente levantamos el servidor.
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Servidor escuchando en http://localhost:${PORT}`);
  });
}

export default app;
