import { Router } from 'express';
import { UserController } from '../controllers';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { Role } from '../types';

const router = Router();
const userController = new UserController();

router.get(
  '/',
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
