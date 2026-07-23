import { Feedback } from '../models';
import { IFeedback } from '../interfaces';

export class FeedbackRepository {
  async findById(id: string): Promise<IFeedback | null> {
    const doc = await Feedback.findById(id);
    return doc ? (doc.toObject() as unknown as IFeedback) : null;
  }

  async findByIdLean(id: string): Promise<IFeedback | null> {
    const doc = await Feedback.findById(id);
    return doc ? (doc.toObject() as unknown as IFeedback) : null;
  }

  async findByCycleAndManager(
    companyId: string,
    cycleId: string,
    managerId: string
  ): Promise<IFeedback[]> {
    const docs = await Feedback.find({ companyId, cycleId, managerId });
    return docs.map((doc) => doc.toObject() as unknown as IFeedback);
  }

  async findByCycleAndEmployee(
    companyId: string,
    cycleId: string,
    employeeId: string
  ): Promise<IFeedback | null> {
    const doc = await Feedback.findOne({ companyId, cycleId, employeeId });
    return doc ? (doc.toObject() as unknown as IFeedback) : null;
  }

  async findByManager(companyId: string, managerId: string): Promise<IFeedback[]> {
    const docs = await Feedback.find({ companyId, managerId })
      .sort({ createdAt: -1 })
      .populate('employeeId', 'name email')
      .populate('cycleId', 'month year');
    return docs.map((doc) => doc.toObject() as unknown as IFeedback);
  }

  async findByEmployee(companyId: string, employeeId: string): Promise<IFeedback[]> {
    const docs = await Feedback.find({ companyId, employeeId })
      .sort({ createdAt: -1 })
      .populate('managerId', 'name email')
      .populate('cycleId', 'month year');
    return docs.map((doc) => doc.toObject() as unknown as IFeedback);
  }

  async findByCycle(companyId: string, cycleId: string): Promise<IFeedback[]> {
    const docs = await Feedback.find({ companyId, cycleId })
      .populate('managerId', 'name email')
      .populate('employeeId', 'name email');
    return docs.map((doc) => doc.toObject() as unknown as IFeedback);
  }

  async findExistingFeedback(
    companyId: string,
    cycleId: string,
    managerId: string,
    employeeId: string
  ): Promise<IFeedback | null> {
    const doc = await Feedback.findOne({ companyId, cycleId, managerId, employeeId });
    return doc ? (doc.toObject() as unknown as IFeedback) : null;
  }

  async create(data: {
    companyId: string;
    cycleId: string;
    managerId: string;
    employeeId: string;
    feedbackItems: Array<{ parameter: string; score: number; comment: string }>;
  }): Promise<IFeedback> {
    const doc = await Feedback.create(data);
    return doc.toObject() as unknown as IFeedback;
  }

  async updateSubmitted(id: string, companyId: string): Promise<IFeedback | null> {
    const doc = await Feedback.findOneAndUpdate(
      { _id: id, companyId },
      { submitted: true, submittedAt: new Date() },
      { new: true }
    );
    return doc ? (doc.toObject() as unknown as IFeedback) : null;
  }

  async updateFeedbackItems(
    id: string,
    companyId: string,
    feedbackItems: Array<{ parameter: string; score: number; comment: string }>
  ): Promise<IFeedback | null> {
    const doc = await Feedback.findOneAndUpdate(
      { _id: id, companyId, submitted: false },
      { feedbackItems },
      { new: true }
    );
    return doc ? (doc.toObject() as unknown as IFeedback) : null;
  }

  async getPendingFeedbackForManagers(
    companyId: string,
    cycleId: string
  ): Promise<Array<{ managerId: string; totalAssigned: number; completed: number; pending: number }>> {
    return Feedback.aggregate([
      { $match: { companyId, cycleId } },
      {
        $group: {
          _id: '$managerId',
          totalAssigned: { $sum: 1 },
          completed: {
            $sum: { $cond: ['$submitted', 1, 0] },
          },
          pending: {
            $sum: { $cond: ['$submitted', 0, 1] },
          },
        },
      },
      {
        $project: {
          managerId: '$_id',
          totalAssigned: 1,
          completed: 1,
          pending: 1,
          _id: 0,
        },
      },
    ]);
  }
}
