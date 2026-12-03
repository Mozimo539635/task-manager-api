import { z } from './zod.js';

export const createCommentSchema = z.object({
  text: z.string().trim().min(1, 'Комментарий не может быть пустым').max(2000, 'Комментарий: максимум 2000 символов'),
});
