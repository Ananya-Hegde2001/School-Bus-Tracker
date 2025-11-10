import { Router } from 'express';
import { login, register } from '../controllers/authController.js';
import { auth } from '../middleware/auth.js';

const router = Router();
router.post('/login', login);
router.post('/register', auth(['Admin']), register);

export default router;
