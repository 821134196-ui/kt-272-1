import axiosInstance from './index'
import { ShipmentBatch, ShippingLabel, PaginationParams, PaginationResult, BatchItem } from '@/types'

export const getPendingShipments = (params: PaginationParams): Promise<PaginationResult<ShipmentBatch>> => {
  return axiosInstance.get('/supplier/shipment/pending', { params })
}

export const createShipmentBatch = (data: {
  orderId: string
  items: BatchItem[]
}): Promise<ShipmentBatch> => {
  return axiosInstance.post('/supplier/shipment/batches', data)
}

export const getShipmentBatches = (params: PaginationParams & { orderId?: string }): Promise<PaginationResult<ShipmentBatch>> => {
  return axiosInstance.get('/supplier/shipment/batches', { params })
}

export const getShipmentBatchDetail = (batchId: string): Promise<ShipmentBatch> => {
  return axiosInstance.get(`/supplier/shipment/batches/${batchId}`)
}

export const updateShipmentBatch = (batchId: string, data: Partial<ShipmentBatch>): Promise<ShipmentBatch> => {
  return axiosInstance.put(`/supplier/shipment/batches/${batchId}`, data)
}

export const deleteShipmentBatch = (batchId: string): Promise<void> => {
  return axiosInstance.delete(`/supplier/shipment/batches/${batchId}`)
}

export const confirmShipment = (batchId: string, data: {
  trackingNo: string
  logisticsCompany: string
}): Promise<ShipmentBatch> => {
  return axiosInstance.post(`/supplier/shipment/batches/${batchId}/confirm`, data)
}

export const batchConfirmShipment = (batchIds: string[], data: {
  logisticsCompany: string
}): Promise<ShipmentBatch[]> => {
  return axiosInstance.post('/supplier/shipment/batches/batch-confirm', { batchIds, ...data })
}

export const generateShippingLabels = (batchIds: string[]): Promise<ShippingLabel[]> => {
  return axiosInstance.post('/supplier/shipment/labels/generate', { batchIds })
}

export const exportShippingLabelsExcel = (batchIds: string[]): Promise<Blob> => {
  return axiosInstance.get('/supplier/shipment/labels/export-excel', {
    params: { batchIds: batchIds.join(',') },
    responseType: 'blob'
  })
}

export const exportShippingLabelsPDF = (batchIds: string[]): Promise<Blob> => {
  return axiosInstance.get('/supplier/shipment/labels/export-pdf', {
    params: { batchIds: batchIds.join(',') },
    responseType: 'blob'
  })
}

export const getShipmentBatchesByOrder = (orderId: string): Promise<ShipmentBatch[]> => {
  return axiosInstance.get(`/supplier/shipment/orders/${orderId}/batches`)
}
