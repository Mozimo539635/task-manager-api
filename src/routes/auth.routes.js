import { Router } from 'express';
import * as controller from '../controllers/auth.controller.js';
import { validate } from '../middleware/validate.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { registerSchema, loginSchema } from '../validators/auth.schemas.js';

const router = Router();

router.post('/register', validate({ body: registerSchema }), controller.register); // гость
router.post('/login', validate({ body: loginSchema }), controller.login); // гость
router.get('/me', requireAuth, controller.me); // любой вошедший

export default router;
