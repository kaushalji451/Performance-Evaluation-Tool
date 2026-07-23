import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/AuthService';
import { UnauthorizedError } from '../utils/AppError';
import { JwtPayload } from '../types';

export interface AuthenticatedRequest extends Request {
  userId?: string;
  companyId?: string;
  role?: string;
}

const authService = new AuthService();

export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('No token provided');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded: JwtPayload = authService.verifyToken(token);
    req.userId = decoded.userId;
    req.companyId = decoded.companyId;
    req.role = decoded.role;
    next();
  } catch (error) {
    next(error);
  }
};
