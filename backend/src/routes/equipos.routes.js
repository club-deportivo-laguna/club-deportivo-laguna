import { Router } from 'express';
import {
  actualizarEquipo,
  crearEquipo,
  eliminarEquipo,
  listarEquipos,
  obtenerEquipo,
} from '../controllers/equipos.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', listarEquipos);
router.get('/:id', obtenerEquipo);
router.post('/', requireAuth, crearEquipo);
router.put('/:id', requireAuth, actualizarEquipo);
router.delete('/:id', requireAuth, requireAdmin, eliminarEquipo);

export default router;
