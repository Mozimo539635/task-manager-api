// Проверка роли. Использовать после requireAuth.
// Пример: router.post('/', requireAuth, requireRole('admin'), controller.create)
import { HttpError } from '../utils/HttpError.js';

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      throw new HttpError(401, 'Требуется авторизация');
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new HttpError(403, 'Недостаточно прав для выполнения операции');
    }
    next();
  };
}
