import { Router } from 'express';
import { AuthController } from '../controllers';
import { authenticate } from '../middlewares/auth';
import { loginSchema } from '../validators/authValidator';
import { validate } from '../validators/validateMiddleware';

const router = Router();
const authController = new AuthController();

router.post(
  '/login',
  validate(loginSchema),
  authController.login
);

router.get(
  '/me',
  authenticate,
  authController.getProfile
);

export default router;
