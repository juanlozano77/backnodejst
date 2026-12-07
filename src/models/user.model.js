import { collection, query, where, getDocsFromServer, addDoc } from "firebase/firestore";
import { db } from "../config/firebase.js";
import { withTimeout } from "../utils/httpError.js";

const usersCollection = collection(db, process.env.FIRESTORE_USERS_COLLECTION || "users");

export const getUserByEmail = async (email) => {
  const q = query(usersCollection, where("email", "==", email));
  const snapshot = await withTimeout(getDocsFromServer(q));
  if (snapshot.empty) return null;
  const user = snapshot.docs[0];
  return { id: user.id, ...user.data() };
};

export const createUser = async (data) => {
  const ref = await withTimeout(addDoc(usersCollection, data));
  return { id: ref.id, ...data };
};
