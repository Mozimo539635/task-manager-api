// Бизнес-логика проектов
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';
import { userBriefSelect } from '../utils/selects.js';

// Связанные данные: владелец проекта и количество задач (Prisma include)
const projectInclude = {
  owner: { select: userBriefSelect },
  _count: { select: { tasks: true } },
};

export async function listProjects() {
  return prisma.project.findMany({
    include: projectInclude,
    orderBy: { id: 'asc' },
  });
}

export async function getProjectById(id) {
  const project = await prisma.project.findUnique({ where: { id }, include: projectInclude });
  if (!project) {
    throw new HttpError(404, `Проект с id=${id} не найден`);
  }
  return project;
}

export async function createProject(data, ownerId) {
  return prisma.project.create({
    data: { ...data, ownerId },
    include: projectInclude,
  });
}

export async function updateProject(id, data) {
  await getProjectById(id); // 404, если проекта нет
  return prisma.project.update({ where: { id }, data, include: projectInclude });
}

export async function deleteProject(id) {
  const project = await getProjectById(id);
  if (project._count.tasks > 0) {
    throw new HttpError(
      409,
      `Нельзя удалить проект: в нём есть задачи (${project._count.tasks}). Сначала удалите или перенесите их.`,
    );
  }
  await prisma.project.delete({ where: { id } });
}
