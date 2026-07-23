import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { UserRepository } from '../repositories';
import { config } from '../config';
import { UnauthorizedError, NotFoundError } from '../utils/AppError';
import { JwtPayload } from '../types';
import { IUser } from '../interfaces';

interface LoginResult {
  token: string;
  user: Omit<IUser, 'password'>;
}

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.userRepository.findByEmailAndCompany(email, '');

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new UnauthorizedError('Account is deactivated');
    }

    const payload: JwtPayload = {
      userId: user._id.toString(),
      companyId: user.companyId,
      role: user.role,
    };

    const token = jwt.sign(payload, config.jwtSecret, {
      expiresIn: '7d',
    });

    const { password: _, ...userWithoutPassword } = user as IUser & { password: string };

    return {
      token,
      user: userWithoutPassword as Omit<IUser, 'password'>,
    };
  }

  async getProfile(userId: string): Promise<IUser> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  verifyToken(token: string): JwtPayload {
    try {
      return jwt.verify(token, config.jwtSecret) as JwtPayload;
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}
