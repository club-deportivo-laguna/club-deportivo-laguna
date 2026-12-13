import { Router } from 'express';
import { login, obtenerMe, registrar } from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/registro', registrar);
router.post('/login', login);
router.get('/me', requireAuth, obtenerMe);

export default router;
