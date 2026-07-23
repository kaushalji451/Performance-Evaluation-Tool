import { FeedbackCycleRepository, FeedbackRepository } from '../repositories';
import { IFeedbackCycle } from '../interfaces';
import { NotFoundError, BadRequestError, ForbiddenError } from '../utils/AppError';
import { FeedbackCycleStatus } from '../types';

export class FeedbackCycleService {
  private cycleRepository: FeedbackCycleRepository;
  private feedbackRepository: FeedbackRepository;

  constructor() {
    this.cycleRepository = new FeedbackCycleRepository();
    this.feedbackRepository = new FeedbackRepository();
  }

  async createCycle(
    companyId: string,
    month: number,
    year: number,
    status?: FeedbackCycleStatus
  ): Promise<IFeedbackCycle> {
    const existing = await this.cycleRepository.findByCompanyAndMonth(
      companyId,
      month,
      year
    );
    if (existing) {
      throw new BadRequestError('Feedback cycle already exists for this month');
    }

    return this.cycleRepository.create({
      companyId,
      month,
      year,
      status: status || FeedbackCycleStatus.OPEN,
    });
  }

  async getCycles(companyId: string): Promise<IFeedbackCycle[]> {
    return this.cycleRepository.findActiveCyclesByCompany(companyId);
  }

  async getLatestOpenCycle(companyId: string): Promise<IFeedbackCycle> {
    const cycle = await this.cycleRepository.findLatestOpenCycle(companyId);
    if (!cycle) {
      throw new NotFoundError('No open feedback cycle found');
    }
    return cycle;
  }

  async updateCycleStatus(
    id: string,
    companyId: string,
    status: FeedbackCycleStatus
  ): Promise<IFeedbackCycle> {
    const cycle = await this.cycleRepository.findById(id);
    if (!cycle) {
      throw new NotFoundError('Feedback cycle not found');
    }
    if (cycle.companyId.toString() !== companyId) {
      throw new ForbiddenError('Access denied to this feedback cycle');
    }

    const updated = await this.cycleRepository.updateStatus(id, companyId, status);
    if (!updated) {
      throw new NotFoundError('Failed to update feedback cycle');
    }
    return updated;
  }

  async getCycleCompletionStatus(
    companyId: string,
    cycleId: string
  ): Promise<
    Array<{
      managerId: string;
      managerName: string;
      totalAssigned: number;
      completed: number;
      pending: number;
      employees: Array<{ employeeId: string; employeeName: string; submitted: boolean }>;
    }>
  > {
    const cycle = await this.cycleRepository.findById(cycleId);
    if (!cycle) {
      throw new NotFoundError('Feedback cycle not found');
    }
    if (cycle.companyId.toString() !== companyId) {
      throw new ForbiddenError('Access denied to this feedback cycle');
    }

    const feedbacks = await this.feedbackRepository.findByCycle(companyId, cycleId);

    const managerMap = new Map<
      string,
      {
        managerName: string;
        employees: Array<{ employeeId: string; employeeName: string; submitted: boolean }>;
      }
    >();

    for (const feedback of feedbacks) {
      const managerId = feedback.managerId.toString();
      const employeeId = feedback.employeeId.toString();

      if (!managerMap.has(managerId)) {
        const managerData = feedback.managerId as unknown as { name: string; _id: string };
        managerMap.set(managerId, {
          managerName: managerData.name || 'Unknown',
          employees: [],
        });
      }

      const employeeData = feedback.employeeId as unknown as { name: string; _id: string };
      managerMap.get(managerId)!.employees.push({
        employeeId,
        employeeName: employeeData.name || 'Unknown',
        submitted: feedback.submitted,
      });
    }

    const result: Array<{
      managerId: string;
      managerName: string;
      totalAssigned: number;
      completed: number;
      pending: number;
      employees: Array<{ employeeId: string; employeeName: string; submitted: boolean }>;
    }> = [];

    managerMap.forEach((value, key) => {
      const completed = value.employees.filter((e) => e.submitted).length;
      result.push({
        managerId: key,
        managerName: value.managerName,
        totalAssigned: value.employees.length,
        completed,
        pending: value.employees.length - completed,
        employees: value.employees,
      });
    });

    return result;
  }
}
