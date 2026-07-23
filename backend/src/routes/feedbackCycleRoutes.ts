import { Router } from 'express';
import { FeedbackCycleController } from '../controllers';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { Role } from '../types';
import { createCycleSchema, updateCycleStatusSchema } from '../validators/cycleValidator';
import { validate } from '../validators/validateMiddleware';

const router = Router();
const cycleController = new FeedbackCycleController();

router.get(
  '/',
  authenticate,
  cycleController.getCycles
);

router.get(
  '/latest-open',
  authenticate,
  cycleController.getLatestOpenCycle
);

router.post(
  '/',
  authenticate,
  authorize(Role.HR),
  validate(createCycleSchema),
  cycleController.createCycle
);

router.put(
  '/:id/status',
  authenticate,
  authorize(Role.HR),
  validate(updateCycleStatusSchema),
  cycleController.updateCycleStatus
);

router.get(
  '/:cycleId/completion',
  authenticate,
  authorize(Role.HR),
  cycleController.getCompletionStatus
);

export default router;
