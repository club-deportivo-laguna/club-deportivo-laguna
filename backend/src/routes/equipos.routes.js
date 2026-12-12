import { Router } from 'express';
import {
  actualizarEquipo,
  crearEquipo,
  eliminarEquipo,
  listarEquipos,
  obtenerEquipo,
} from '../controllers/equipos.controller.js';

const router = Router();

router.get('/', listarEquipos);
router.get('/:id', obtenerEquipo);
router.post('/', crearEquipo);
router.put('/:id', actualizarEquipo);
router.delete('/:id', eliminarEquipo);

export default router;
