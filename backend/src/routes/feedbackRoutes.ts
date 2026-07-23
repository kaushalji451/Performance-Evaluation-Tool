import { Router } from 'express';
import { FeedbackController } from '../controllers';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { Role } from '../types';
import { createFeedbackSchema, updateFeedbackSchema } from '../validators/feedbackValidator';
import { validate } from '../validators/validateMiddleware';

const router = Router();
const feedbackController = new FeedbackController();

router.post(
  '/',
  authenticate,
  authorize(Role.MANAGER),
  validate(createFeedbackSchema),
  feedbackController.createFeedback
);

router.put(
  '/:id',
  authenticate,
  authorize(Role.MANAGER),
  validate(updateFeedbackSchema),
  feedbackController.updateFeedback
);

router.patch(
  '/:id/submit',
  authenticate,
  authorize(Role.MANAGER),
  feedbackController.submitFeedback
);

router.get(
  '/my-history',
  authenticate,
  authorize(Role.EMPLOYEE),
  feedbackController.getMyHistory
);

router.get(
  '/team',
  authenticate,
  authorize(Role.MANAGER),
  feedbackController.getTeamFeedbacks
);

export default router;
