import {
  collection,
  doc,
  getDocsFromServer,
  getDocFromServer,
  addDoc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../config/firebase.js";
import { withTimeout } from "../utils/httpError.js";

const COLLECTION = process.env.FIRESTORE_COLLECTION || "products";
const productsCollection = collection(db, COLLECTION);

// Convierte un documento de Firestore en un objeto plano con su id
const toProduct = (snap) => ({ id: snap.id, ...snap.data() });

export const getAllProducts = async () => {
  const snapshot = await withTimeout(getDocsFromServer(productsCollection));
  return snapshot.docs.map(toProduct);
};

export const getProductById = async (id) => {
  const snap = await withTimeout(getDocFromServer(doc(db, COLLECTION, id)));
  return snap.exists() ? toProduct(snap) : null;
};

export const createProduct = async (data) => {
  const ref = await withTimeout(addDoc(productsCollection, data));
  return { id: ref.id, ...data };
};

export const updateProduct = async (id, data) => {
  const ref = doc(db, COLLECTION, id);
  const snap = await withTimeout(getDocFromServer(ref));
  if (!snap.exists()) return null;
  await withTimeout(updateDoc(ref, data));
  return { id, ...snap.data(), ...data };
};

export const deleteProduct = async (id) => {
  const ref = doc(db, COLLECTION, id);
  const snap = await withTimeout(getDocFromServer(ref));
  if (!snap.exists()) return false;
  await withTimeout(deleteDoc(ref));
  return true;
};
