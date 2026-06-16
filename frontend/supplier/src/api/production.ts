import axiosInstance from './index'
import { Order, ProductionPlan, PaginationParams, PaginationResult } from '@/types'

export const getPendingOrders = (params: PaginationParams): Promise<PaginationResult<Order>> => {
  return axiosInstance.get('/supplier/production/pending', { params })
}

export const acceptOrder = (orderId: string): Promise<Order> => {
  return axiosInstance.post(`/supplier/production/orders/${orderId}/accept`)
}

export const batchAcceptOrders = (orderIds: string[]): Promise<Order[]> => {
  return axiosInstance.post('/supplier/production/orders/batch-accept', { orderIds })
}

export const getProductionPlans = (params: PaginationParams & { status?: string }): Promise<PaginationResult<ProductionPlan>> => {
  return axiosInstance.get('/supplier/production/plans', { params })
}

export const getOrderDetail = (orderId: string): Promise<Order> => {
  return axiosInstance.get(`/supplier/production/orders/${orderId}`)
}

export const updateProductionProgress = (planId: string, progress: number): Promise<ProductionPlan> => {
  return axiosInstance.put(`/supplier/production/plans/${planId}/progress`, { progress })
}

export const markAsReadyToShip = (orderId: string): Promise<Order> => {
  return axiosInstance.post(`/supplier/production/orders/${orderId}/ready-to-ship`)
}

export const getStockingOrders = (params: PaginationParams): Promise<PaginationResult<Order>> => {
  return axiosInstance.get('/supplier/production/stocking', { params })
}

export const getReadyToShipOrders = (params: PaginationParams): Promise<PaginationResult<Order>> => {
  return axiosInstance.get('/supplier/production/ready-to-ship', { params })
}
