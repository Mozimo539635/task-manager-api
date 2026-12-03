// Проверка JWT. Если токен верный — кладёт пользователя в req.user, иначе 401.
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';
import { publicUserSelect } from '../utils/selects.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw new HttpError(401, 'Требуется авторизация: передайте заголовок Authorization: Bearer <token>');
  }

  const token = header.slice('Bearer '.length).trim();

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Недействительный или просроченный токен');
  }

  // Берём пользователя из БД, чтобы роль была актуальной
  // и удалённый пользователь не мог пользоваться старым токеном
  const user = await prisma.user.findUnique({
    where: { id: Number(payload.sub) },
    select: publicUserSelect,
  });

  if (!user) {
    throw new HttpError(401, 'Пользователь токена не найден');
  }

  req.user = user;
  next();
}
