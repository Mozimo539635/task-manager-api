// Бизнес-логика комментариев к задачам
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';
import { userBriefSelect } from '../utils/selects.js';
import { findTaskOr404 } from './task.service.js';

const commentInclude = { author: { select: userBriefSelect } };

export async function listComments(taskId) {
  await findTaskOr404(taskId);
  return prisma.comment.findMany({
    where: { taskId },
    include: commentInclude,
    orderBy: { createdAt: 'asc' },
  });
}

export async function createComment(taskId, { text }, currentUser) {
  await findTaskOr404(taskId);
  return prisma.comment.create({
    data: { text, taskId, authorId: currentUser.id },
    include: commentInclude,
  });
}

export async function deleteComment(id, currentUser) {
  const comment = await prisma.comment.findUnique({ where: { id } });
  if (!comment) {
    throw new HttpError(404, `Комментарий с id=${id} не найден`);
  }
  if (currentUser.role !== 'admin' && comment.authorId !== currentUser.id) {
    throw new HttpError(403, 'Удалить комментарий может только его автор или администратор');
  }
  await prisma.comment.delete({ where: { id } });
}
