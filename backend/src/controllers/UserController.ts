import { Response, NextFunction } from 'express';
import { UserService } from '../services/UserService';
import { AuthenticatedRequest } from '../middlewares/auth';
import { sendSuccess } from '../utils/response';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  getEmployees = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const employees = await this.userService.getEmployeesByCompany(
        req.companyId!
      );
      sendSuccess(res, 'Employees fetched successfully', employees);
    } catch (error) {
      next(error);
    }
  };

  getManagers = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const managers = await this.userService.getManagersByCompany(
        req.companyId!
      );
      sendSuccess(res, 'Managers fetched successfully', managers);
    } catch (error) {
      next(error);
    }
  };

  getTeamMembers = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const team = await this.userService.getTeamMembers(
        req.companyId!,
        req.userId!
      );
      sendSuccess(res, 'Team members fetched successfully', team);
    } catch (error) {
      next(error);
    }
  };
}
