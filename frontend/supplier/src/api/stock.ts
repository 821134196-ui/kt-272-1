import axiosInstance from './index'
import { Stock, StockWarning, ReplacementProduct, ReplacementRequest, PaginationParams, PaginationResult, TrackingInfo } from '@/types'

export const getStockList = (params: PaginationParams & { keyword?: string; isWarning?: boolean }): Promise<PaginationResult<Stock>> => {
  return axiosInstance.get('/supplier/stock/list', { params })
}

export const getStockDetail = (stockId: string): Promise<Stock> => {
  return axiosInstance.get(`/supplier/stock/${stockId}`)
}

export const getStockWarnings = (params: PaginationParams): Promise<PaginationResult<StockWarning>> => {
  return axiosInstance.get('/supplier/stock/warnings', { params })
}

export const getReplacementProducts = (productId: string): Promise<ReplacementProduct[]> => {
  return axiosInstance.get(`/supplier/stock/products/${productId}/replacements`)
}

export const createReplacementRequest = (data: {
  orderId: string
  originalProductId: string
  replacementProductId: string
  quantity: number
  reason: string
}): Promise<ReplacementRequest> => {
  return axiosInstance.post('/supplier/stock/replacements', data)
}

export const getReplacementRequests = (params: PaginationParams): Promise<PaginationResult<ReplacementRequest>> => {
  return axiosInstance.get('/supplier/stock/replacements', { params })
}

export const getDashboardStats = (): Promise<import('@/types').DashboardStats> => {
  return axiosInstance.get('/supplier/stock/dashboard/stats')
}

export const getTrackingList = (params: PaginationParams & { status?: string }): Promise<PaginationResult<TrackingInfo>> => {
  return axiosInstance.get('/supplier/stock/tracking/list', { params })
}

export const getTrackingDetail = (trackingId: string): Promise<TrackingInfo> => {
  return axiosInstance.get(`/supplier/stock/tracking/${trackingId}`)
}

export const getTrackingByOrder = (orderId: string): Promise<TrackingInfo[]> => {
  return axiosInstance.get(`/supplier/stock/tracking/order/${orderId}`)
}

export const updateStock = (stockId: string, data: Partial<Stock>): Promise<Stock> => {
  return axiosInstance.put(`/supplier/stock/${stockId}`, data)
}

export const batchUpdateStock = (data: { stockIds: string[]; updates: Partial<Stock> }): Promise<Stock[]> => {
  return axiosInstance.put('/supplier/stock/batch-update', data)
}
