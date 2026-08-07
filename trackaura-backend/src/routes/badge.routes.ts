import { Router } from 'express';
import { getBadges, getBadgeDefinitions } from '../controllers/badge.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.get('/definitions', getBadgeDefinitions);
router.get('/', authMiddleware, getBadges);

export default router;
