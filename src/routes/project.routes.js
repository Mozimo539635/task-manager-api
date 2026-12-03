import { Router } from 'express';
import * as controller from '../controllers/project.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireRole } from '../middleware/requireRole.js';
import { idParamSchema } from '../validators/zod.js';
import { createProjectSchema, updateProjectSchema } from '../validators/project.schemas.js';

const router = Router();

// Чтение — публичное (доступно гостю)
router.get('/', controller.list);
router.get('/:id', validate({ params: idParamSchema }), controller.getById);

// Изменение — только admin
router.post('/', requireAuth, requireRole('admin'), validate({ body: createProjectSchema }), controller.create);
router.patch(
  '/:id',
  requireAuth,
  requireRole('admin'),
  validate({ params: idParamSchema, body: updateProjectSchema }),
  controller.update,
);
router.delete('/:id', requireAuth, requireRole('admin'), validate({ params: idParamSchema }), controller.remove);

export default router;
