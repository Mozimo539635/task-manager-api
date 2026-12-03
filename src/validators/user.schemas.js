import { z } from './zod.js';

export const updateRoleSchema = z.object({
  role: z.enum(['user', 'admin']),
});
