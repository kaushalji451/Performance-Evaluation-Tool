import { User } from '../models';
import { IUser } from '../interfaces';

export class UserRepository {
  async findById(id: string): Promise<IUser | null> {
    const doc = await User.findById(id);
    return doc ? (doc.toObject() as unknown as IUser) : null;
  }

  async findByIdWithPassword(id: string): Promise<IUser | null> {
    const doc = await User.findById(id).select('+password');
    return doc ? (doc.toObject() as unknown as IUser) : null;
  }

  async findByEmailAndCompany(
    email: string,
    companyId: string
  ): Promise<IUser | null> {
    const query: Record<string, unknown> = { email };
    if (companyId) {
      query.companyId = companyId;
    }
    const doc = await User.findOne(query).select('+password');
    return doc ? (doc.toObject() as unknown as IUser) : null;
  }

  async findByCompany(companyId: string): Promise<IUser[]> {
    const docs = await User.find({ companyId });
    return docs.map((doc) => doc.toObject() as unknown as IUser);
  }

  async findByCompanyAndRole(companyId: string, role: string): Promise<IUser[]> {
    const docs = await User.find({ companyId, role });
    return docs.map((doc) => doc.toObject() as unknown as IUser);
  }

  async findByManagerId(companyId: string, managerId: string): Promise<IUser[]> {
    const docs = await User.find({ companyId, managerId, role: 'employee' });
    return docs.map((doc) => doc.toObject() as unknown as IUser);
  }

  async findActiveEmployeesByCompany(companyId: string): Promise<IUser[]> {
    const docs = await User.find({ companyId, isActive: true, role: 'employee' });
    return docs.map((doc) => doc.toObject() as unknown as IUser);
  }

  async findManagersByCompany(companyId: string): Promise<IUser[]> {
    const docs = await User.find({ companyId, role: 'manager', isActive: true });
    return docs.map((doc) => doc.toObject() as unknown as IUser);
  }

  async create(data: {
    companyId: string;
    managerId?: string | null;
    name: string;
    email: string;
    password: string;
    role: string;
  }): Promise<IUser> {
    const doc = await User.create(data);
    return doc.toObject() as unknown as IUser;
  }

  async countByCompanyAndRole(companyId: string): Promise<Record<string, number>> {
    const results = await User.aggregate([
      { $match: { companyId, isActive: true } },
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);
    const counts: Record<string, number> = {};
    for (const result of results) {
      counts[result._id] = result.count;
    }
    return counts;
  }
}
