// Централизованная обработка ошибок: все ошибки приложения попадают сюда
// и превращаются в единый JSON-формат { error: { message, details? } }.
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { HttpError } from '../utils/HttpError.js';

// 404 для несуществующих маршрутов
export function notFoundHandler(req, res) {
  res.status(404).json({ error: { message: `Маршрут ${req.method} ${req.originalUrl} не найден` } });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Наши ошибки с заранее известным статусом
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, details: err.details } });
  }

  // Ошибки валидации zod -> 400
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        message: 'Ошибка валидации входных данных',
        details: err.issues.map((issue) => ({
          field: issue.path.join('.') || null,
          message: issue.message,
        })),
      },
    });
  }

  // Клиент прислал битый JSON -> 400
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: { message: 'Некорректный JSON в теле запроса' } });
  }

  // Слишком большое тело запроса -> 413
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: { message: 'Слишком большое тело запроса' } });
  }

  // Ошибки базы данных Prisma
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({
        error: { message: 'Запись с таким значением уже существует', details: { fields: err.meta?.target } },
      });
    }
    if (err.code === 'P2003') {
      return res.status(409).json({ error: { message: 'Операция нарушает связь с другими данными' } });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ error: { message: 'Запись не найдена' } });
    }
  }

  // Всё остальное — непредвиденная ошибка сервера.
  // В лог пишем только сообщение и стек, без тела запроса (там может быть пароль).
  console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}:`, err.stack || err.message);
  return res.status(500).json({ error: { message: 'Внутренняя ошибка сервера' } });
}
