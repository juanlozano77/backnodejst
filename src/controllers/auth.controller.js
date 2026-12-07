import * as authService from "../services/auth.service.js";

export const login = async (req, res) => {
  const result = await authService.login(req.body);
  res.status(200).json(result);
};
