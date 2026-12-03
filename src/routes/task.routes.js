import { Router } from 'express';
import * as controller from '../controllers/task.controller.js';
import * as commentController from '../controllers/comment.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { idParamSchema } from '../validators/zod.js';
import { createTaskSchema, updateTaskSchema, listTasksQuerySchema } from '../validators/task.schemas.js';
import { createCommentSchema } from '../validators/comment.schemas.js';

const router = Router();

// Все маршруты задач требуют входа (user или admin).
// Проверка «автор / исполнитель / admin» для изменения и удаления — в task.service.js
router.use(requireAuth);

router.get('/', validate({ query: listTasksQuerySchema }), controller.list);
router.get('/:id', validate({ params: idParamSchema }), controller.getById);
router.post('/', validate({ body: createTaskSchema }), controller.create);
router.patch('/:id', validate({ params: idParamSchema, body: updateTaskSchema }), controller.update);
router.delete('/:id', validate({ params: idParamSchema }), controller.remove);

// Комментарии задачи
router.get('/:id/comments', validate({ params: idParamSchema }), commentController.listByTask);
router.post('/:id/comments', validate({ params: idParamSchema, body: createCommentSchema }), commentController.create);

export default router;
