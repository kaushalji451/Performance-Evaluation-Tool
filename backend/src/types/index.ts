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

export interface JwtPayload {
  userId: string;
  companyId: string;
  role: Role;
}
