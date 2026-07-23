import { UserRepository } from '../repositories';
import { IUser } from '../interfaces';
import { NotFoundError } from '../utils/AppError';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async getProfile(userId: string): Promise<IUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  async getEmployeesByCompany(companyId: string): Promise<IUser[]> {
    return this.userRepository.findActiveEmployeesByCompany(companyId);
  }

  async getManagersByCompany(companyId: string): Promise<IUser[]> {
    return this.userRepository.findManagersByCompany(companyId);
  }

  async getTeamMembers(companyId: string, managerId: string): Promise<IUser[]> {
    return this.userRepository.findByManagerId(companyId, managerId);
  }

  async getUserCounts(companyId: string): Promise<Record<string, number>> {
    return this.userRepository.countByCompanyAndRole(companyId);
  }
}
