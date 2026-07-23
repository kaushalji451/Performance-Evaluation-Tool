import { FeedbackRepository, FeedbackCycleRepository, UserRepository } from '../repositories';
import { IFeedback } from '../interfaces';
import {
  NotFoundError,
  BadRequestError,
  ForbiddenError,
  ConflictError,
} from '../utils/AppError';
import { Role, FeedbackParameter, FeedbackCycleStatus } from '../types';

export class FeedbackService {
  private feedbackRepository: FeedbackRepository;
  private cycleRepository: FeedbackCycleRepository;
  private userRepository: UserRepository;

  constructor() {
    this.feedbackRepository = new FeedbackRepository();
    this.cycleRepository = new FeedbackCycleRepository();
    this.userRepository = new UserRepository();
  }

  private async validateCycleAndAccess(
    cycleId: string,
    companyId: string
  ): Promise<void> {
    const cycle = await this.cycleRepository.findById(cycleId);
    if (!cycle) {
      throw new NotFoundError('Feedback cycle not found');
    }
    if (cycle.companyId.toString() !== companyId) {
      throw new ForbiddenError('Access denied');
    }
    if (cycle.status !== FeedbackCycleStatus.OPEN) {
      throw new BadRequestError('Feedback cycle is locked');
    }
  }

  async createFeedback(
    companyId: string,
    managerId: string,
    employeeId: string,
    cycleId: string,
    feedbackItems: Array<{ parameter: string; score: number; comment: string }>
  ): Promise<IFeedback> {
    await this.validateCycleAndAccess(cycleId, companyId);

    const employee = await this.userRepository.findById(employeeId);
    if (!employee) {
      throw new NotFoundError('Employee not found');
    }
    if (employee.companyId.toString() !== companyId) {
      throw new ForbiddenError('Employee does not belong to this company');
    }

    const existingFeedback = await this.feedbackRepository.findExistingFeedback(
      companyId,
      cycleId,
      managerId,
      employeeId
    );

    if (existingFeedback) {
      throw new ConflictError(
        'Feedback already exists for this employee in this cycle'
      );
    }

    const validParameters = Object.values(FeedbackParameter);
    const submittedParameters = feedbackItems.map((item) => item.parameter);
    const missingParams = validParameters.filter(
      (p) => !submittedParameters.includes(p)
    );
    if (missingParams.length > 0) {
      throw new BadRequestError(
        `Missing parameters: ${missingParams.join(', ')}`
      );
    }

    return this.feedbackRepository.create({
      companyId,
      cycleId,
      managerId,
      employeeId,
      feedbackItems,
    });
  }

  async updateFeedback(
    feedbackId: string,
    companyId: string,
    managerId: string,
    feedbackItems: Array<{ parameter: string; score: number; comment: string }>
  ): Promise<IFeedback> {
    const feedback = await this.feedbackRepository.findById(feedbackId);
    if (!feedback) {
      throw new NotFoundError('Feedback not found');
    }
    if (feedback.companyId.toString() !== companyId) {
      throw new ForbiddenError('Access denied');
    }
    if (feedback.managerId.toString() !== managerId) {
      throw new ForbiddenError('You can only edit your own feedback');
    }
    if (feedback.submitted) {
      throw new BadRequestError('Cannot edit submitted feedback');
    }

    const updated = await this.feedbackRepository.updateFeedbackItems(
      feedbackId,
      companyId,
      feedbackItems
    );
    if (!updated) {
      throw new NotFoundError('Failed to update feedback');
    }
    return updated;
  }

  async submitFeedback(
    feedbackId: string,
    companyId: string,
    managerId: string
  ): Promise<IFeedback> {
    const feedback = await this.feedbackRepository.findById(feedbackId);
    if (!feedback) {
      throw new NotFoundError('Feedback not found');
    }
    if (feedback.companyId.toString() !== companyId) {
      throw new ForbiddenError('Access denied');
    }
    if (feedback.managerId.toString() !== managerId) {
      throw new ForbiddenError('You can only submit your own feedback');
    }
    if (feedback.submitted) {
      throw new BadRequestError('Feedback already submitted');
    }

    const submitted = await this.feedbackRepository.updateSubmitted(
      feedbackId,
      companyId
    );
    if (!submitted) {
      throw new NotFoundError('Failed to submit feedback');
    }
    return submitted;
  }

  async getManagerFeedbacks(
    companyId: string,
    managerId: string
  ): Promise<IFeedback[]> {
    return this.feedbackRepository.findByManager(companyId, managerId);
  }

  async getEmployeeFeedbacks(
    companyId: string,
    employeeId: string
  ): Promise<IFeedback[]> {
    return this.feedbackRepository.findByEmployee(companyId, employeeId);
  }

  async getTeamFeedbacks(
    companyId: string,
    managerId: string
  ): Promise<IFeedback[]> {
    return this.feedbackRepository.findByManager(companyId, managerId);
  }
}
