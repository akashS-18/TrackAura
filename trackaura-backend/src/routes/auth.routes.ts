import { Router } from 'express';
import { register, login, getMe, updateTheme, updateProfile, upgradePremium } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', authMiddleware, getMe);
router.put('/theme', authMiddleware, updateTheme);
router.put('/me', authMiddleware, updateProfile);
router.put('/premium', authMiddleware, upgradePremium);

export default router;
