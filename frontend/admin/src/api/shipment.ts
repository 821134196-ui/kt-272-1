import { get, post, put } from '@/utils/request';
import { Shipment, TrackingRecord, OrderBatch } from '@/types';
import { ListParams, PaginationResponse, CreateShipmentRequest } from '@/types/api';

export const getShipmentsApi = (params: ListParams) =>
  get<PaginationResponse<Shipment>>('/shipments', params);

export const getShipmentApi = (id: string) =>
  get<Shipment>(`/shipments/${id}`);

export const createShipmentApi = (data: CreateShipmentRequest) =>
  post<Shipment>('/shipments', data);

export const updateShipmentApi = (
  id: string,
  data: Partial<Omit<Shipment, 'id'>>
) => put<Shipment>(`/shipments/${id}`, data);

export const getBatchesApi = (params: ListParams) =>
  get<PaginationResponse<OrderBatch>>('/batches', params);

export const getBatchApi = (id: string) =>
  get<OrderBatch>(`/batches/${id}`);

export const getOrderBatchesShipmentApi = (orderId: string) =>
  get<OrderBatch[]>(`/orders/${orderId}/batches`);

export const updateBatchShipmentStatusApi = (
  batchId: string,
  status: string,
  remark?: string
) =>
  post<OrderBatch>(`/batches/${batchId}/status`, { status, remark });

export const generateShippingLabelApi = (shipmentId: string) =>
  post<{ url: string; labelNo: string }>(
    `/shipments/${shipmentId}/generate-label`
  );

export const printShippingLabelApi = (shipmentId: string) =>
  import('@/utils/request').then(({ download }) =>
    download(
      `/shipments/${shipmentId}/print-label`,
      undefined,
      `shipping-label-${shipmentId}.pdf`
    )
  );

export const getTrackingInfoApi = (shipmentId: string) =>
  get<TrackingRecord[]>(`/shipments/${shipmentId}/tracking`);

export const refreshTrackingInfoApi = (shipmentId: string) =>
  post<TrackingRecord[]>(`/shipments/${shipmentId}/refresh-tracking`);

export const getTrackingListApi = (params: ListParams) =>
  get<PaginationResponse<Shipment>>('/shipments/tracking', params);

export const getShipmentStatisticsApi = (params?: {
  startDate?: string;
  endDate?: string;
}) =>
  get<{
    total: number;
    pending: number;
    shipped: number;
    inTransit: number;
    delivered: number;
    returned: number;
  }>('/shipments/statistics', params);

export const getCarriersApi = () =>
  get<{ code: string; name: string }[]>('/shipments/carriers');

export const exportShipmentsApi = (params?: ListParams) =>
  import('@/utils/request').then(({ download }) =>
    download('/shipments/export', params, 'shipments.xlsx')
  );
