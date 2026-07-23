import { Router } from 'express';
import { FeedbackCycleController } from '../controllers';
import { UserController } from '../controllers';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { Role } from '../types';

const router = Router();
const cycleController = new FeedbackCycleController();
const userController = new UserController();

router.get(
  '/pending',
  authenticate,
  authorize(Role.HR),
  cycleController.getCycles
);

router.get(
  '/users',
  authenticate,
  authorize(Role.HR),
  userController.getEmployees
);

router.get(
  '/managers',
  authenticate,
  authorize(Role.HR),
  userController.getManagers
);

export default router;
