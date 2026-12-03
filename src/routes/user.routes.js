import { Router } from 'express';
import * as controller from '../controllers/user.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { idParamSchema } from '../validators/zod.js';
import { updateRoleSchema } from '../validators/user.schemas.js';

const router = Router();

// Все маршруты пользователей — только для admin
router.use(requireAuth, requireRole('admin'));

router.get('/', controller.list);
router.patch('/:id/role', validate({ params: idParamSchema, body: updateRoleSchema }), controller.updateRole);

export default router;
