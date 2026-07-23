import { Router } from 'express';
import { UserController } from '../controllers';
import { authenticate } from '../middlewares/auth';
import { authorize } from '../middlewares/authorize';
import { Role } from '../types';

const router = Router();
const userController = new UserController();

router.get(
  '/team',
  authenticate,
  authorize(Role.MANAGER),
  userController.getTeamMembers
);

export default router;
