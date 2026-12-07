// Carga los productos iniciales en Firestore (tomados de la tabla "stock"
// del sistema de punto de venta original). Ejecutar una sola vez: npm run seed
import "dotenv/config";
import { createProduct } from "../src/models/product.model.js";

const productos = [
  { nombre: "Camisa manga larga", precio: 150, stock: 19, categoria: "Camisas" },
  { nombre: "Camisa manga corta", precio: 120, stock: 24, categoria: "Camisas" },
  { nombre: "Corbata", precio: 50, stock: 49, categoria: "Accesorios" },
  { nombre: "Pantalon", precio: 250, stock: 160, categoria: "Pantalones" },
];

for (const p of productos) {
  const creado = await createProduct({ ...p, createdAt: new Date().toISOString() });
  console.log(`Creado: ${creado.nombre} (${creado.id})`);
}
process.exit(0);
