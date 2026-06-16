import api from './index'
import {
  Address,
  Order,
  OrderItem,
  CreateOrderRequest,
  EmployeeQuota,
  SignOffRecord,
  SignOffRequest
} from '../types'

export interface AddressFormData {
  recipientName: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault: boolean
}

export interface OrderListParams {
  page?: number
  pageSize?: number
  status?: string
}

export interface OrderListResponse {
  list: Order[]
  total: number
  page: number
  pageSize: number
}

export interface OrderPreviewResponse {
  giftboxName: string
  items: OrderItem[]
  totalPrice: number
  availableQuota: number
  remainingQuotaAfterOrder: number
  isWithinBudget: boolean
  address: Address
}

export interface SignOffListParams {
  page?: number
  pageSize?: number
  status?: string
}

export interface SignOffListResponse {
  list: SignOffRecord[]
  total: number
  page: number
  pageSize: number
}

export const selfApi = {
  login: (employeeNo: string, password: string) =>
    api.post<{ token: string; user: any; quota: EmployeeQuota }>('/employee/auth/login', {
      employeeNo,
      password
    }),

  getProfile: () => api.get<any>('/employee/profile'),

  getQuota: () => api.get<EmployeeQuota>('/employee/quota'),

  getAddresses: () => api.get<Address[]>('/employee/addresses'),

  createAddress: (data: AddressFormData) => api.post<Address>('/employee/addresses', data),

  updateAddress: (id: string, data: AddressFormData) =>
    api.put<Address>(`/employee/addresses/${id}`, data),

  deleteAddress: (id: string) => api.delete(`/employee/addresses/${id}`),

  setDefaultAddress: (id: string) =>
    api.post<Address>(`/employee/addresses/${id}/set-default`),

  getOrders: (params?: OrderListParams) =>
    api.get<OrderListResponse>('/employee/orders', { params }),

  getOrderDetail: (id: string) => api.get<Order>(`/employee/orders/${id}`),

  previewOrder: (data: CreateOrderRequest) =>
    api.post<OrderPreviewResponse>('/employee/orders/preview', data),

  createOrder: (data: CreateOrderRequest) =>
    api.post<{ id: string; orderNo: string }>('/employee/orders', data),

  getSignOffList: (params?: SignOffListParams) =>
    api.get<SignOffListResponse>('/employee/sign-offs', { params }),

  getSignOffDetail: (id: string) => api.get<SignOffRecord>(`/employee/sign-offs/${id}`),

  signOff: (data: SignOffRequest) => api.post('/employee/sign-offs', data)
}
