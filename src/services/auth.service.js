// Бизнес-логика регистрации и входа
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';
import { publicUserSelect } from '../utils/selects.js';

// Одинаковое сообщение для неверного email и неверного пароля,
// чтобы по ответу нельзя было узнать, зарегистрирован ли email
const INVALID_CREDENTIALS = 'Неверный email или пароль';

export async function register({ name, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new HttpError(409, 'Пользователь с таким email уже зарегистрирован');
  }

  // Храним только хеш пароля (Argon2id), исходный пароль не сохраняется
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

  return prisma.user.create({
    data: { name, email, passwordHash, role: 'user' }, // роль всегда user
    select: publicUserSelect,
  });
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  const passwordOk = user ? await argon2.verify(user.passwordHash, password) : false;
  if (!passwordOk) {
    throw new HttpError(401, INVALID_CREDENTIALS);
  }

  const token = jwt.sign({ sub: String(user.id), role: user.role }, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn,
  });

  return {
    token,
    tokenType: 'Bearer',
    expiresIn: env.jwtExpiresIn,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
}
