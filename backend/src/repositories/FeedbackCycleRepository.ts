import { FeedbackCycle } from '../models';
import { IFeedbackCycle } from '../interfaces';
import { FeedbackCycleStatus } from '../types';

export class FeedbackCycleRepository {
  async findById(id: string): Promise<IFeedbackCycle | null> {
    const doc = await FeedbackCycle.findById(id);
    return doc ? (doc.toObject() as unknown as IFeedbackCycle) : null;
  }

  async findByCompanyAndMonth(
    companyId: string,
    month: number,
    year: number
  ): Promise<IFeedbackCycle | null> {
    const doc = await FeedbackCycle.findOne({ companyId, month, year });
    return doc ? (doc.toObject() as unknown as IFeedbackCycle) : null;
  }

  async findOpenCycleByCompany(
    companyId: string,
    month: number,
    year: number
  ): Promise<IFeedbackCycle | null> {
    const doc = await FeedbackCycle.findOne({
      companyId,
      month,
      year,
      status: FeedbackCycleStatus.OPEN,
    });
    return doc ? (doc.toObject() as unknown as IFeedbackCycle) : null;
  }

  async findActiveCyclesByCompany(companyId: string): Promise<IFeedbackCycle[]> {
    const docs = await FeedbackCycle.find({ companyId }).sort({ year: -1, month: -1 });
    return docs.map((doc) => doc.toObject() as unknown as IFeedbackCycle);
  }

  async findLatestOpenCycle(companyId: string): Promise<IFeedbackCycle | null> {
    const doc = await FeedbackCycle.findOne({
      companyId,
      status: FeedbackCycleStatus.OPEN,
    }).sort({ year: -1, month: -1 });
    return doc ? (doc.toObject() as unknown as IFeedbackCycle) : null;
  }

  async create(data: {
    companyId: string;
    month: number;
    year: number;
    status?: FeedbackCycleStatus;
  }): Promise<IFeedbackCycle> {
    const doc = await FeedbackCycle.create(data);
    return doc.toObject() as unknown as IFeedbackCycle;
  }

  async updateStatus(
    id: string,
    companyId: string,
    status: FeedbackCycleStatus
  ): Promise<IFeedbackCycle | null> {
    const doc = await FeedbackCycle.findOneAndUpdate(
      { _id: id, companyId },
      { status },
      { new: true }
    );
    return doc ? (doc.toObject() as unknown as IFeedbackCycle) : null;
  }
}
