import { get, post } from '@/utils/request';
import { AfterSales, SignOffRecord } from '@/types';
import { ListParams, PaginationResponse, ProcessAfterSalesRequest } from '@/types/api';

export const getAfterSalesListApi = (params: ListParams) =>
  get<PaginationResponse<AfterSales>>('/aftersales', params);

export const getAfterSalesApi = (id: string) =>
  get<AfterSales>(`/aftersales/${id}`);

export const getOrderAfterSalesApi = (orderId: string) =>
  get<AfterSales[]>(`/orders/${orderId}/aftersales`);

export const processAfterSalesApi = (data: ProcessAfterSalesRequest) =>
  post<AfterSales>('/aftersales/process', data);

export const approveAfterSalesApi = (id: string, comment: string) =>
  post<AfterSales>(`/aftersales/${id}/approve`, { comment });

export const rejectAfterSalesApi = (id: string, comment: string) =>
  post<AfterSales>(`/aftersales/${id}/reject`, { comment });

export const processRefundApi = (id: string, refundAmount: number, comment: string) =>
  post<AfterSales>(`/aftersales/${id}/refund`, { refundAmount, comment });

export const reissueShipmentApi = (
  id: string,
  shipmentId: string,
  comment: string
) => post<AfterSales>(`/aftersales/${id}/reissue`, { shipmentId, comment });

export const returnShipmentApi = (id: string, trackingNo: string, carrier: string, comment: string) =>
  post<AfterSales>(`/aftersales/${id}/return-shipment`, { trackingNo, carrier, comment });

export const closeAfterSalesApi = (id: string, comment: string) =>
  post<AfterSales>(`/aftersales/${id}/close`, { comment });

export const getSignOffListApi = (params: ListParams) =>
  get<PaginationResponse<SignOffRecord>>('/aftersales/sign-offs', params);

export const getSignOffApi = (id: string) =>
  get<SignOffRecord>(`/aftersales/sign-offs/${id}`);

export const getAfterSalesSignOffApi = (afterSalesId: string) =>
  get<SignOffRecord>(`/aftersales/${afterSalesId}/sign-off`);

export const getAfterSalesStatisticsApi = (params?: {
  startDate?: string;
  endDate?: string;
}) =>
  get<{
    total: number;
    pending: number;
    processing: number;
    refunded: number;
    reissued: number;
    closed: number;
    rejected: number;
    byType: {
      refund: number;
      reissue: number;
      return: number;
      exchange: number;
    };
  }>('/aftersales/statistics', params);

export const exportAfterSalesApi = (params?: ListParams) =>
  import('@/utils/request').then(({ download }) =>
    download('/aftersales/export', params, 'aftersales.xlsx')
  );
