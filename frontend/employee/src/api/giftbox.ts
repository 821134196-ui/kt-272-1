import api from './index'
import { GiftboxTemplate, CombinationRuleValidation } from '../types'

export interface GiftboxListParams {
  page?: number
  pageSize?: number
  status?: string
}

export interface GiftboxListResponse {
  list: GiftboxTemplate[]
  total: number
  page: number
  pageSize: number
}

export const giftboxApi = {
  getList: (params?: GiftboxListParams) =>
    api.get<GiftboxListResponse>('/employee/giftbox/templates', { params }),

  getDetail: (id: string) =>
    api.get<GiftboxTemplate>(`/employee/giftbox/templates/${id}`),

  validateCombination: (templateId: string, selectedItems: Record<string, string[]>) =>
    api.post<CombinationRuleValidation>(
      `/employee/giftbox/templates/${templateId}/validate`,
      { selectedItems }
    ),

  calculatePrice: (templateId: string, selectedItems: Record<string, string[]>) =>
    api.post<{ totalPrice: number; breakdown: { name: string; price: number }[] }>(
      `/employee/giftbox/templates/${templateId}/calculate`,
      { selectedItems }
    )
}
