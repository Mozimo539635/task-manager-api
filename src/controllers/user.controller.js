import * as userService from '../services/user.service.js';

export async function list(req, res) {
  res.status(200).json(await userService.listUsers());
}

export async function updateRole(req, res) {
  const user = await userService.updateUserRole(req.validated.params.id, req.validated.body.role, req.user);
  res.status(200).json(user);
}
