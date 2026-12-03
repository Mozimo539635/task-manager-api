// Наборы полей для Prisma select.
// Нужны, чтобы passwordHash никогда не попадал в HTTP-ответы.

// Публичные данные пользователя (без хеша пароля)
export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
};

// Краткие данные пользователя для вложенных объектов (автор, исполнитель)
export const userBriefSelect = {
  id: true,
  name: true,
};
