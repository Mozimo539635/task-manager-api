import { Router } from 'express';
import * as controller from '../controllers/comment.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { idParamSchema } from '../validators/zod.js';

const router = Router();

// Удалить комментарий может автор или admin (проверка в comment.service.js)
router.delete('/:id', requireAuth, validate({ params: idParamSchema }), controller.remove);

export default router;
