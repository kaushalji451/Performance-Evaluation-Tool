import { Response, NextFunction } from 'express';
import { FeedbackCycleService } from '../services/FeedbackCycleService';
import { AuthenticatedRequest } from '../middlewares/auth';
import { sendSuccess } from '../utils/response';

export class FeedbackCycleController {
  private cycleService: FeedbackCycleService;

  constructor() {
    this.cycleService = new FeedbackCycleService();
  }

  getCycles = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const cycles = await this.cycleService.getCycles(req.companyId!);
      sendSuccess(res, 'Feedback cycles fetched successfully', cycles);
    } catch (error) {
      next(error);
    }
  };

  getLatestOpenCycle = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const cycle = await this.cycleService.getLatestOpenCycle(req.companyId!);
      sendSuccess(res, 'Latest open cycle fetched successfully', cycle);
    } catch (error) {
      next(error);
    }
  };

  createCycle = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { month, year, status } = req.body;
      const cycle = await this.cycleService.createCycle(
        req.companyId!,
        month,
        year,
        status
      );
      sendSuccess(res, 'Feedback cycle created successfully', cycle, 201);
    } catch (error) {
      next(error);
    }
  };

  updateCycleStatus = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const cycle = await this.cycleService.updateCycleStatus(
        id,
        req.companyId!,
        status
      );
      sendSuccess(res, 'Feedback cycle status updated successfully', cycle);
    } catch (error) {
      next(error);
    }
  };

  getCompletionStatus = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { cycleId } = req.params;
      const status = await this.cycleService.getCycleCompletionStatus(
        req.companyId!,
        cycleId
      );
      sendSuccess(res, 'Completion status fetched successfully', status);
    } catch (error) {
      next(error);
    }
  };
}
