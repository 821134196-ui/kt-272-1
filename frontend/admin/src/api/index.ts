export * from './giftbox';
export * from './employee';
export * from './order';
export * from './approval';
export * from './shipment';
export * from './finance';
export * from './aftersales';
import { get, post, put, del, upload, download } from '@/utils/request';
import { LoginRequest, LoginResponse } from '@/types/api';
import { User, DashboardStats, ChartData } from '@/types';

export const loginApi = (data: LoginRequest) =>
  post<LoginResponse>('/auth/login', data);

export const logoutApi = () => post<void>('/auth/logout');

export const refreshTokenApi = (refreshToken: string) =>
  post<{ accessToken: string; refreshToken: string }>('/auth/refresh', {
    refreshToken
  });

export const getCurrentUserApi = () => get<User>('/auth/me');

export const getDashboardStatsApi = () => get<DashboardStats>('/dashboard/stats');

export const getOrderTrendApi = (days: number = 30) =>
  get<ChartData>('/dashboard/order-trend', { days });

export const getShipmentTrendApi = (days: number = 30) =>
  get<ChartData>('/dashboard/shipment-trend', { days });

export const getDepartmentStatsApi = () =>
  get<ChartData>('/dashboard/department-stats');

export const getCategoryStatsApi = () =>
  get<ChartData>('/dashboard/category-stats');

export { get, post, put, del, upload, download };
