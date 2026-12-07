import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/products.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";

const router = Router();

// Todas las rutas de productos requieren token
router.use(authenticate);

router.get("/", getProducts);
router.post("/create", createProduct); // antes de "/:id" para que no se confunda con un id
router.get("/:id", getProductById);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
