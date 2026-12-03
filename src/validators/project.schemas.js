import { z, notEmpty, notEmptyMessage } from './zod.js';

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, 'Название: минимум 2 символа').max(150, 'Название: максимум 150 символов'),
  description: z.string().trim().max(2000, 'Описание: максимум 2000 символов').nullable().optional(),
});

export const updateProjectSchema = createProjectSchema.partial().refine(notEmpty, notEmptyMessage);
