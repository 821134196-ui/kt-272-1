import { get, post, put, del } from '@/utils/request';
import { Order, OrderBatch, Contract } from '@/types';
import { ListParams, PaginationResponse, CreateOrderRequest } from '@/types/api';

export const getOrdersApi = (params: ListParams) =>
  get<PaginationResponse<Order>>('/orders', params);

export const getOrderApi = (id: string) =>
  get<Order>(`/orders/${id}`);

export const createOrderApi = (data: CreateOrderRequest) =>
  post<Order>('/orders', data);

export const updateOrderApi = (id: string, data: Partial<Order>) =>
  put<Order>(`/orders/${id}`, data);

export const cancelOrderApi = (id: string, reason: string) =>
  post<Order>(`/orders/${id}/cancel`, { reason });

export const getOrderBatchesApi = (orderId: string) =>
  get<OrderBatch[]>(`/orders/${orderId}/batches`);

export const createOrderBatchApi = (
  orderId: string,
  data: {
    itemIds: string[];
    estimatedShipDate: string;
  }
) => post<OrderBatch>(`/orders/${orderId}/batches`, data);

export const updateOrderBatchApi = (
  orderId: string,
  batchId: string,
  data: Partial<Omit<OrderBatch, 'id' | 'orderId'>>
) => put<OrderBatch>(`/orders/${orderId}/batches/${batchId}`, data);

export const deleteOrderBatchApi = (orderId: string, batchId: string) =>
  del<void>(`/orders/${orderId}/batches/${batchId}`);

export const getContractsApi = (params: ListParams) =>
  get<PaginationResponse<Contract>>('/contracts', params);

export const getContractApi = (id: string) =>
  get<Contract>(`/contracts/${id}`);

export const getOrderContractApi = (orderId: string) =>
  get<Contract>(`/orders/${orderId}/contract`);

export const generateContractApi = (orderId: string) =>
  post<Contract>(`/orders/${orderId}/contract/generate`);

export const updateContractApi = (
  id: string,
  data: Partial<Contract>
) => put<Contract>(`/contracts/${id}`, data);

export const signContractApi = (id: string) =>
  post<Contract>(`/contracts/${id}/sign`);

export const downloadContractApi = (id: string) =>
  import('@/utils/request').then(({ download }) =>
    download(`/contracts/${id}/download`, undefined, `contract-${id}.pdf`)
  );

export const getOrderStatisticsApi = (params?: {
  startDate?: string;
  endDate?: string;
}) =>
  get<{
    total: number;
    pendingApproval: number;
    approved: number;
    processing: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    completed: number;
  }>('/orders/statistics', params);

export const exportOrdersApi = (params?: ListParams) =>
  import('@/utils/request').then(({ download }) =>
    download('/orders/export', params, 'orders.xlsx')
  );
