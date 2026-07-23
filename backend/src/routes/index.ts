import { Router } from 'express';
import authRoutes from './authRoutes';
import employeeRoutes from './employeeRoutes';
import managerRoutes from './managerRoutes';
import feedbackRoutes from './feedbackRoutes';
import feedbackCycleRoutes from './feedbackCycleRoutes';
import hrRoutes from './hrRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/employees', employeeRoutes);
router.use('/manager', managerRoutes);
router.use('/feedback', feedbackRoutes);
router.use('/feedback-cycle', feedbackCycleRoutes);
router.use('/hr', hrRoutes);

export default router;
