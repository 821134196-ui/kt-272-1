import api from './index'
import { AfterSalesRecord, AfterSalesApplyRequest } from '../types'

export interface AfterSalesListParams {
  page?: number
  pageSize?: number
  status?: string
  type?: string
}

export interface AfterSalesListResponse {
  list: AfterSalesRecord[]
  total: number
  page: number
  pageSize: number
}

export const afterSalesApi = {
  getList: (params?: AfterSalesListParams) =>
    api.get<AfterSalesListResponse>('/employee/after-sales', { params }),

  getDetail: (id: string) =>
    api.get<AfterSalesRecord>(`/employee/after-sales/${id}`),

  apply: (data: AfterSalesApplyRequest) =>
    api.post<{ id: string; afterSalesNo: string }>('/employee/after-sales', data),

  uploadPhoto: (file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post<{ url: string }>('/employee/after-sales/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
  },

  cancel: (id: string) =>
    api.post(`/employee/after-sales/${id}/cancel`)
}
