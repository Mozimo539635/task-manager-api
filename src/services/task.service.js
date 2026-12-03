// Бизнес-логика задач (основная сущность)
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';
import { userBriefSelect } from '../utils/selects.js';

// Связанные данные задачи: проект, автор, исполнитель (Prisma include + select)
const taskInclude = {
  project: { select: { id: true, name: true } },
  creator: { select: userBriefSelect },
  assignee: { select: userBriefSelect },
};

// Проверка, что проект и исполнитель из тела запроса существуют
async function checkReferences({ projectId, assigneeId }) {
  if (projectId !== undefined) {
    const project = await prisma.project.findUnique({ where: { id: projectId }, select: { id: true } });
    if (!project) {
      throw new HttpError(400, `Проект с id=${projectId} не существует`);
    }
  }
  if (assigneeId !== undefined && assigneeId !== null) {
    const user = await prisma.user.findUnique({ where: { id: assigneeId }, select: { id: true } });
    if (!user) {
      throw new HttpError(400, `Пользователь-исполнитель с id=${assigneeId} не существует`);
    }
  }
}

export async function findTaskOr404(id) {
  const task = await prisma.task.findUnique({ where: { id } });
  if (!task) {
    throw new HttpError(404, `Задача с id=${id} не найдена`);
  }
  return task;
}

export async function listTasks({ status, priority, projectId, assigneeId, search, page, limit }) {
  const where = {
    ...(status && { status }),
    ...(priority && { priority }),
    ...(projectId && { projectId }),
    ...(assigneeId && { assigneeId }),
    ...(search && { title: { contains: search, mode: 'insensitive' } }),
  };

  // Список и общее количество получаем в одной транзакции
  const [data, total] = await prisma.$transaction([
    prisma.task.findMany({
      where,
      include: taskInclude,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.task.count({ where }),
  ]);

  return {
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function getTaskById(id) {
  const task = await prisma.task.findUnique({
    where: { id },
    include: {
      ...taskInclude,
      comments: {
        include: { author: { select: userBriefSelect } },
        orderBy: { createdAt: 'asc' },
      },
    },
  });
  if (!task) {
    throw new HttpError(404, `Задача с id=${id} не найдена`);
  }
  return task;
}

export async function createTask(data, currentUser) {
  await checkReferences(data);
  return prisma.task.create({
    // Автор задачи — проверенный пользователь из JWT, а не значение из тела запроса
    data: { ...data, creatorId: currentUser.id },
    include: taskInclude,
  });
}

// Права на изменение:
// - admin и автор задачи могут менять любые поля;
// - исполнитель может менять только статус;
// - остальные получают 403.
export async function updateTask(id, data, currentUser) {
  const task = await findTaskOr404(id);

  const isAdmin = currentUser.role === 'admin';
  const isCreator = task.creatorId === currentUser.id;
  const isAssignee = task.assigneeId === currentUser.id;

  if (!isAdmin && !isCreator) {
    if (!isAssignee) {
      throw new HttpError(403, 'Изменять задачу могут только её автор, исполнитель или администратор');
    }
    const otherFields = Object.keys(data).filter((key) => key !== 'status');
    if (otherFields.length > 0) {
      throw new HttpError(403, 'Исполнитель может изменять только статус задачи', { fields: otherFields });
    }
  }

  await checkReferences(data);
  return prisma.task.update({ where: { id }, data, include: taskInclude });
}

export async function deleteTask(id, currentUser) {
  const task = await findTaskOr404(id);
  if (currentUser.role !== 'admin' && task.creatorId !== currentUser.id) {
    throw new HttpError(403, 'Удалить задачу может только её автор или администратор');
  }
  // Комментарии задачи удалятся автоматически (onDelete: Cascade)
  await prisma.task.delete({ where: { id } });
}
