// Управление пользователями (только для администратора)
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';
import { publicUserSelect } from '../utils/selects.js';

export async function listUsers() {
  return prisma.user.findMany({ select: publicUserSelect, orderBy: { id: 'asc' } });
}

export async function updateUserRole(id, role, currentUser) {
  if (id === currentUser.id) {
    throw new HttpError(400, 'Нельзя изменить собственную роль');
  }
  const user = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!user) {
    throw new HttpError(404, `Пользователь с id=${id} не найден`);
  }
  return prisma.user.update({ where: { id }, data: { role }, select: publicUserSelect });
}
