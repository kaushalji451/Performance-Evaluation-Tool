export enum Role {
  EMPLOYEE = 'employee',
  MANAGER = 'manager',
  HR = 'hr',
}

export enum FeedbackCycleStatus {
  OPEN = 'OPEN',
  LOCKED = 'LOCKED',
}

export enum FeedbackParameter {
  OWNERSHIP = 'Ownership',
  COMMUNICATION = 'Communication',
  QUALITY_OF_WORK = 'Quality of Work',
  COLLABORATION = 'Collaboration',
  INITIATIVE = 'Initiative',
}

export interface Company {
  _id: string;
  name: string;
  createdAt: string;
}

export interface User {
  _id: string;
  companyId: string;
  managerId: string | null;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface FeedbackItem {
  parameter: FeedbackParameter;
  score: number;
  comment: string;
}

export interface Feedback {
  _id: string;
  companyId: string;
  cycleId: CycleInfo | string;
  managerId: UserInfo | string;
  employeeId: UserInfo | string;
  submitted: boolean;
  submittedAt: string | null;
  feedbackItems: FeedbackItem[];
  createdAt: string;
}

export interface CycleInfo {
  _id: string;
  month: number;
  year: number;
  status: FeedbackCycleStatus;
}

export interface UserInfo {
  _id: string;
  name: string;
  email: string;
}

export interface FeedbackCycle {
  _id: string;
  companyId: string;
  month: number;
  year: number;
  status: FeedbackCycleStatus;
  createdAt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface ManagerCompletionStatus {
  managerId: string;
  managerName: string;
  totalAssigned: number;
  completed: number;
  pending: number;
  employees: Array<{
    employeeId: string;
    employeeName: string;
    submitted: boolean;
  }>;
}
