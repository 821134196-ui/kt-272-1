/**
 * 通用 API 契约
 */

import { PaginationDto, PaginationResultDto, ResponseDto } from '@giftbox/common';

export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
  success: boolean;
  timestamp: string;
  traceId?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  role?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    phone?: string;
    avatar?: string;
    enterpriseId?: string;
    supplierId?: string;
    permissions: string[];
  };
}

export interface UserInfoDto {
  id: string;
  name: string;
  email: string;
  role: string;
  phone?: string;
  avatar?: string;
  enterpriseId?: string;
  supplierId?: string;
  department?: string;
  position?: string;
  permissions: string[];
  createdAt: string;
}

export interface HealthCheckResponse {
  status: 'UP' | 'DOWN';
  version: string;
  timestamp: string;
  services: {
    database: 'UP' | 'DOWN';
    redis?: 'UP' | 'DOWN';
    storage?: 'UP' | 'DOWN';
  };
}

export interface DashboardStatsDto {
  totalOrders: number;
  pendingApprovals: number;
  pendingShipments: number;
  totalEmployees: number;
  totalRevenue: number;
  budgetUsed: number;
  budgetTotal: number;
  orderTrend: Array<{ date: string; count: number; amount: number }>;
  departmentStats: Array<{
    departmentId: string;
    departmentName: string;
    employeeCount: number;
    orderCount: number;
    amount: number;
  }>;
  categoryStats: Array<{
    category: string;
    itemCount: number;
    orderCount: number;
  }>;
  recentOrders: Array<{
    id: string;
    orderNo: string;
    name: string;
    amount: number;
    status: string;
    createdAt: string;
  }>;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginationResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface BatchOperationRequest {
  ids: string[];
  operation: string;
  params?: Record<string, any>;
}

export interface BatchOperationResponse {
  success: number;
  failed: number;
  total: number;
  errors: Array<{
    id: string;
    error: string;
  }>;
}

export interface OptionDto<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
  extra?: any;
}

export interface DepartmentOptionDto {
  id: string;
  name: string;
  employeeCount: number;
  parentId?: string;
}

export interface FileUploadResponse {
  url: string;
  fileName: string;
  fileSize: number;
  fileType: string;
  fileId: string;
}

export interface ValidationErrorDto {
  field: string;
  message: string;
  value?: any;
}

export interface ErrorResponse extends ApiResponse {
  code: number;
  message: string;
  errors?: ValidationErrorDto[];
  path?: string;
}
