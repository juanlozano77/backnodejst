import * as productsService from "../services/products.service.js";

// Express 5 envía automáticamente los errores de funciones async
// al middleware de errores, por eso no hace falta try/catch acá.

export const getProducts = async (req, res) => {
  const products = await productsService.getAll();
  res.status(200).json(products);
};

export const getProductById = async (req, res) => {
  const product = await productsService.getById(req.params.id);
  res.status(200).json(product);
};

export const createProduct = async (req, res) => {
  const product = await productsService.create(req.body);
  res.status(201).json({ message: "Producto creado", product });
};

export const updateProduct = async (req, res) => {
  const product = await productsService.update(req.params.id, req.body);
  res.status(200).json({ message: "Producto actualizado", product });
};

export const deleteProduct = async (req, res) => {
  await productsService.remove(req.params.id);
  res.status(200).json({ message: `Producto '${req.params.id}' eliminado` });
};
