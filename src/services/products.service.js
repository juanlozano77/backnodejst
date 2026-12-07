import * as Product from "../models/product.model.js";
import { HttpError } from "../utils/httpError.js";

// Valida y normaliza los datos de un producto.
// partial = true para actualizaciones (no exige todos los campos).
const validateProduct = (body, { partial = false } = {}) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "El cuerpo de la petición debe ser un objeto JSON");
  }

  const errors = [];
  const data = {};
  const { nombre, precio, stock, categoria, descripcion } = body;

  if (nombre !== undefined || !partial) {
    if (typeof nombre !== "string" || nombre.trim() === "") {
      errors.push("'nombre' es obligatorio y debe ser un texto");
    } else data.nombre = nombre.trim();
  }

  if (precio !== undefined || !partial) {
    if (typeof precio !== "number" || Number.isNaN(precio) || precio < 0) {
      errors.push("'precio' es obligatorio y debe ser un número mayor o igual a 0");
    } else data.precio = precio;
  }

  if (stock !== undefined || !partial) {
    if (!Number.isInteger(stock) || stock < 0) {
      errors.push("'stock' es obligatorio y debe ser un entero mayor o igual a 0");
    } else data.stock = stock;
  }

  if (categoria !== undefined) {
    if (typeof categoria !== "string") errors.push("'categoria' debe ser un texto");
    else data.categoria = categoria.trim();
  }

  if (descripcion !== undefined) {
    if (typeof descripcion !== "string") errors.push("'descripcion' debe ser un texto");
    else data.descripcion = descripcion.trim();
  }

  if (errors.length) throw new HttpError(400, "Datos de producto inválidos", errors);
  if (partial && Object.keys(data).length === 0) {
    throw new HttpError(400, "No se envió ningún campo para actualizar");
  }
  return data;
};

export const getAll = () => Product.getAllProducts();

export const getById = async (id) => {
  const product = await Product.getProductById(id);
  if (!product) throw new HttpError(404, `No existe un producto con id '${id}'`);
  return product;
};

export const create = (body) => {
  const data = validateProduct(body);
  return Product.createProduct({ ...data, createdAt: new Date().toISOString() });
};

export const update = async (id, body) => {
  const data = validateProduct(body, { partial: true });
  const product = await Product.updateProduct(id, {
    ...data,
    updatedAt: new Date().toISOString(),
  });
  if (!product) throw new HttpError(404, `No existe un producto con id '${id}'`);
  return product;
};

export const remove = async (id) => {
  const deleted = await Product.deleteProduct(id);
  if (!deleted) throw new HttpError(404, `No existe un producto con id '${id}'`);
};
