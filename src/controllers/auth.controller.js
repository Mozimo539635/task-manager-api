// Контроллеры принимают HTTP-запрос, вызывают сервис и отправляют ответ.
// Логики БД здесь нет — она в сервисах.
import * as authService from '../services/auth.service.js';

export async function register(req, res) {
  const user = await authService.register(req.validated.body);
  res.status(201).json(user);
}

export async function login(req, res) {
  const result = await authService.login(req.validated.body);
  res.status(200).json(result);
}

export async function me(req, res) {
  res.status(200).json(req.user);
}
