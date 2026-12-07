import * as usersService from "../services/users.service.js";

export const createUser = async (req, res) => {
  const user = await usersService.register(req.body);
  res.status(201).json({ message: "Usuario creado correctamente", user });
};
