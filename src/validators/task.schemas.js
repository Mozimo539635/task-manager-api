import { z, notEmpty, notEmptyMessage } from './zod.js';

export const TASK_STATUSES = ['TODO', 'IN_PROGRESS', 'DONE'];
export const TASK_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];

const positiveId = (label) =>
  z.number().int(`${label}: должно быть целым числом`).positive(`${label}: должно быть положительным числом`);

// Срок: строка с датой ("2026-12-31" или "2026-12-31T18:00:00Z") или null, чтобы убрать срок
const dueDate = z.union([z.null(), z.coerce.date()], {
  errorMap: () => ({ message: 'Срок: укажите дату (например, 2026-12-31) или null' }),
});

export const createTaskSchema = z.object({
  title: z.string().trim().min(2, 'Название: минимум 2 символа').max(200, 'Название: максимум 200 символов'),
  description: z.string().trim().max(5000, 'Описание: максимум 5000 символов').nullable().optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  dueDate: dueDate.optional(),
  projectId: positiveId('projectId'),
  assigneeId: positiveId('assigneeId').nullable().optional(),
});

export const updateTaskSchema = createTaskSchema.partial().refine(notEmpty, notEmptyMessage);

// Параметры фильтрации и пагинации списка задач: GET /api/tasks?status=TODO&page=1&limit=10
export const listTasksQuerySchema = z.object({
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  projectId: z.coerce.number().int().positive().optional(),
  assigneeId: z.coerce.number().int().positive().optional(),
  search: z.string().trim().min(1).max(100).optional(),
  page: z.coerce.number().int().min(1, 'page: минимум 1').default(1),
  limit: z.coerce.number().int().min(1, 'limit: минимум 1').max(100, 'limit: максимум 100').default(10),
});
