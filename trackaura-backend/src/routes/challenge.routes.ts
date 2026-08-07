import { Router } from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { getChallenges, joinChallenge, checkIn, quitChallenge, createChallenge, deleteChallenge } from '../controllers/challenge.controller';

const router = Router();
router.use(authMiddleware);
router.get('/', getChallenges);
router.post('/', createChallenge);                      // create custom challenge
router.delete('/:challengeId', deleteChallenge);        // delete custom challenge
router.post('/:challengeId/join', joinChallenge);
router.post('/:id/checkin', checkIn);
router.delete('/:id/quit', quitChallenge);

export default router;
