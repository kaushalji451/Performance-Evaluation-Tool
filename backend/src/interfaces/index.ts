import { Role, FeedbackCycleStatus, FeedbackParameter } from '../types';

export interface ICompany {
  _id: string;
  name: string;
  createdAt: Date;
}

export interface IUser {
  _id: string;
  companyId: string;
  managerId: string | null;
  name: string;
  email: string;
  password: string;
  role: Role;
  isActive: boolean;
  createdAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IFeedbackItem {
  parameter: FeedbackParameter;
  score: number;
  comment: string;
}

export interface IFeedback {
  _id: string;
  companyId: string;
  cycleId: string;
  managerId: string;
  employeeId: string;
  submitted: boolean;
  submittedAt: Date | null;
  feedbackItems: IFeedbackItem[];
  createdAt: Date;
}

export interface IFeedbackCycle {
  _id: string;
  companyId: string;
  month: number;
  year: number;
  status: FeedbackCycleStatus;
  createdAt: Date;
}
