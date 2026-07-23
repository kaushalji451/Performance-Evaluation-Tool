import { Response, NextFunction } from 'express';
import { FeedbackService } from '../services/FeedbackService';
import { AuthenticatedRequest } from '../middlewares/auth';
import { sendSuccess } from '../utils/response';

export class FeedbackController {
  private feedbackService: FeedbackService;

  constructor() {
    this.feedbackService = new FeedbackService();
  }

  createFeedback = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { employeeId, cycleId, feedbackItems } = req.body;
      const feedback = await this.feedbackService.createFeedback(
        req.companyId!,
        req.userId!,
        employeeId,
        cycleId,
        feedbackItems
      );
      sendSuccess(res, 'Feedback created successfully', feedback, 201);
    } catch (error) {
      next(error);
    }
  };

  updateFeedback = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { feedbackItems } = req.body;
      const feedback = await this.feedbackService.updateFeedback(
        id,
        req.companyId!,
        req.userId!,
        feedbackItems
      );
      sendSuccess(res, 'Feedback updated successfully', feedback);
    } catch (error) {
      next(error);
    }
  };

  submitFeedback = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const feedback = await this.feedbackService.submitFeedback(
        id,
        req.companyId!,
        req.userId!
      );
      sendSuccess(res, 'Feedback submitted successfully', feedback);
    } catch (error) {
      next(error);
    }
  };

  getMyHistory = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const feedbacks = await this.feedbackService.getEmployeeFeedbacks(
        req.companyId!,
        req.userId!
      );
      sendSuccess(res, 'Feedback history fetched successfully', feedbacks);
    } catch (error) {
      next(error);
    }
  };

  getTeamFeedbacks = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const feedbacks = await this.feedbackService.getManagerFeedbacks(
        req.companyId!,
        req.userId!
      );
      sendSuccess(res, 'Team feedbacks fetched successfully', feedbacks);
    } catch (error) {
      next(error);
    }
  };
}
