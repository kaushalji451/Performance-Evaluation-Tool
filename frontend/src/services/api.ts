import axios from 'axios';
import { ApiResponse, LoginResponse, User, Feedback, FeedbackCycle, ManagerCompletionStatus } from '../types';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: async (email: string, password: string): Promise<ApiResponse<LoginResponse>> => {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', { email, password });
    return data;
  },

  getProfile: async (): Promise<ApiResponse<User>> => {
    const { data } = await api.get<ApiResponse<User>>('/auth/me');
    return data;
  },
};

export const employeeApi = {
  getEmployees: async (): Promise<ApiResponse<User[]>> => {
    const { data } = await api.get<ApiResponse<User[]>>('/employees');
    return data;
  },

  getManagers: async (): Promise<ApiResponse<User[]>> => {
    const { data } = await api.get<ApiResponse<User[]>>('/employees/managers');
    return data;
  },
};

export const managerApi = {
  getTeam: async (): Promise<ApiResponse<User[]>> => {
    const { data } = await api.get<ApiResponse<User[]>>('/manager/team');
    return data;
  },
};

export const feedbackApi = {
  create: async (payload: {
    employeeId: string;
    cycleId: string;
    feedbackItems: Array<{ parameter: string; score: number; comment: string }>;
  }): Promise<ApiResponse<Feedback>> => {
    const { data } = await api.post<ApiResponse<Feedback>>('/feedback', payload);
    return data;
  },

  update: async (
    id: string,
    feedbackItems: Array<{ parameter: string; score: number; comment: string }>
  ): Promise<ApiResponse<Feedback>> => {
    const { data } = await api.put<ApiResponse<Feedback>>(`/feedback/${id}`, { feedbackItems });
    return data;
  },

  submit: async (id: string): Promise<ApiResponse<Feedback>> => {
    const { data } = await api.patch<ApiResponse<Feedback>>(`/feedback/${id}/submit`);
    return data;
  },

  getMyHistory: async (): Promise<ApiResponse<Feedback[]>> => {
    const { data } = await api.get<ApiResponse<Feedback[]>>('/feedback/my-history');
    return data;
  },

  getTeamFeedbacks: async (): Promise<ApiResponse<Feedback[]>> => {
    const { data } = await api.get<ApiResponse<Feedback[]>>('/feedback/team');
    return data;
  },
};

export const cycleApi = {
  getCycles: async (): Promise<ApiResponse<FeedbackCycle[]>> => {
    const { data } = await api.get<ApiResponse<FeedbackCycle[]>>('/feedback-cycle');
    return data;
  },

  getLatestOpen: async (): Promise<ApiResponse<FeedbackCycle>> => {
    const { data } = await api.get<ApiResponse<FeedbackCycle>>('/feedback-cycle/latest-open');
    return data;
  },

  getCompletionStatus: async (cycleId: string): Promise<ApiResponse<ManagerCompletionStatus[]>> => {
    const { data } = await api.get<ApiResponse<ManagerCompletionStatus[]>>(
      `/feedback-cycle/${cycleId}/completion`
    );
    return data;
  },
};

export default api;
