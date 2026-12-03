// Настройка zod: русские сообщения для стандартных ошибок.
// Все схемы импортируют z отсюда, чтобы настройка применялась везде.
import { z } from 'zod';

const typeNames = {
  string: 'строка',
  number: 'число',
  integer: 'целое число',
  boolean: 'логическое значение',
  object: 'объект',
  array: 'массив',
  date: 'дата',
  null: 'null',
};

z.setErrorMap((issue, ctx) => {
  if (issue.code === z.ZodIssueCode.invalid_type) {
    if (issue.received === 'undefined') return { message: 'Обязательное поле' };
    if (issue.received === 'nan') return { message: 'Ожидается число' };
    return { message: `Неверный тип: ожидается ${typeNames[issue.expected] ?? issue.expected}` };
  }
  if (issue.code === z.ZodIssueCode.invalid_enum_value) {
    return { message: `Допустимые значения: ${issue.options.join(', ')}` };
  }
  if (issue.code === z.ZodIssueCode.invalid_date) {
    return { message: 'Некорректная дата' };
  }
  if (issue.code === z.ZodIssueCode.unrecognized_keys) {
    return { message: `Неизвестные поля: ${issue.keys.join(', ')}` };
  }
  return { message: ctx.defaultError };
});

export { z };

// Общая схема для параметра :id в URL
export const idParamSchema = z.object({
  id: z.coerce.number().int('ID должен быть целым числом').positive('ID должен быть положительным числом'),
});

// Схема «хотя бы одно поле», для PATCH-запросов
export const notEmpty = (obj) => Object.keys(obj).length > 0;
export const notEmptyMessage = { message: 'Передайте хотя бы одно поле для изменения' };
