import { get, post } from '@/utils/request';
import { ApprovalRecord } from '@/types';
import { ListParams, PaginationResponse, ApprovalRequest } from '@/types/api';

export const getPendingApprovalsApi = (params: ListParams) =>
  get<PaginationResponse<ApprovalRecord>>('/approvals/pending', params);

export const getApprovalHistoryApi = (params: ListParams) =>
  get<PaginationResponse<ApprovalRecord>>('/approvals/history', params);

export const getOrderApprovalsApi = (orderId: string) =>
  get<ApprovalRecord[]>(`/orders/${orderId}/approvals`);

export const getApprovalApi = (id: string) =>
  get<ApprovalRecord>(`/approvals/${id}`);

export const approveApi = (data: ApprovalRequest) =>
  post<ApprovalRecord>('/approvals/approve', data);

export const rejectApi = (data: ApprovalRequest) =>
  post<ApprovalRecord>('/approvals/reject', data);

export const getApprovalStatisticsApi = () =>
  get<{
    pending: number;
    approved: number;
    rejected: number;
    mine: {
      pending: number;
      approved: number;
      rejected: number;
    };
  }>('/approvals/statistics');
