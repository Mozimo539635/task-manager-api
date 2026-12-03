import { z } from './zod.js';

// Поле role в схеме отсутствует: если клиент пришлёт role, zod его просто отбросит.
// Поэтому назначить себе роль admin при регистрации нельзя.
export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Имя: минимум 2 символа').max(100, 'Имя: максимум 100 символов'),
  email: z.string().trim().toLowerCase().email('Некорректный email').max(255, 'Email: максимум 255 символов'),
  password: z.string().min(8, 'Пароль: минимум 8 символов').max(72, 'Пароль: максимум 72 символа'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Некорректный email'),
  password: z.string().min(1, 'Введите пароль'),
});
