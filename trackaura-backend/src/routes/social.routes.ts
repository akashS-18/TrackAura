import { Router } from 'express';
import { sendFriendRequest, acceptFriendRequest, getPendingRequests, getLeaderboard } from '../controllers/social.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);

router.post('/request', sendFriendRequest);
router.post('/accept/:id', acceptFriendRequest);
router.get('/requests', getPendingRequests);
router.get('/leaderboard', getLeaderboard);

export default router;
