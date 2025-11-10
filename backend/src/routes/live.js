import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getLiveBuses, getLiveBusById } from '../controllers/liveController.js';

const router = Router();
router.get('/buses', auth(['Admin','Dispatcher']), getLiveBuses);
router.get('/buses/:id', auth(['Admin','Dispatcher','Parent','Driver']), getLiveBusById);

export default router;
