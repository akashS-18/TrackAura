import { Router } from 'express';
import { generateReport, getReports, getReport } from '../controllers/report.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

router.use(authMiddleware);
router.get('/', getReports);
router.get('/:id', getReport);
router.post('/generate', generateReport);

export default router;
