import { Router } from 'express';
import { getCatalogos } from '../controllers/catalogos.controller.js';

const router = Router();

router.get('/', getCatalogos);

export default router;
