import { get, post, put, del, upload } from '@/utils/request';
import { GiftboxTemplate, GiftboxItem, CombinationRule } from '@/types';
import {
  CreateGiftboxTemplateRequest,
  UpdateGiftboxTemplateRequest,
  ListParams,
  PaginationResponse
} from '@/types/api';

export const getGiftboxTemplatesApi = (params: ListParams) =>
  get<PaginationResponse<GiftboxTemplate>>('/giftbox/templates', params);

export const getGiftboxTemplateApi = (id: string) =>
  get<GiftboxTemplate>(`/giftbox/templates/${id}`);

export const createGiftboxTemplateApi = (data: CreateGiftboxTemplateRequest) =>
  post<GiftboxTemplate>('/giftbox/templates', data);

export const updateGiftboxTemplateApi = (
  id: string,
  data: UpdateGiftboxTemplateRequest
) => put<GiftboxTemplate>(`/giftbox/templates/${id}`, data);

export const deleteGiftboxTemplateApi = (id: string) =>
  del<void>(`/giftbox/templates/${id}`);

export const publishGiftboxTemplateApi = (id: string) =>
  post<GiftboxTemplate>(`/giftbox/templates/${id}/publish`);

export const unpublishGiftboxTemplateApi = (id: string) =>
  post<GiftboxTemplate>(`/giftbox/templates/${id}/unpublish`);

export const getGiftboxItemsApi = (params: ListParams) =>
  get<PaginationResponse<GiftboxItem>>('/giftbox/items', params);

export const getGiftboxItemApi = (id: string) =>
  get<GiftboxItem>(`/giftbox/items/${id}`);

export const createGiftboxItemApi = (data: Partial<GiftboxItem>) =>
  post<GiftboxItem>('/giftbox/items', data);

export const updateGiftboxItemApi = (
  id: string,
  data: Partial<GiftboxItem>
) => put<GiftboxItem>(`/giftbox/items/${id}`, data);

export const deleteGiftboxItemApi = (id: string) =>
  del<void>(`/giftbox/items/${id}`);

export const uploadItemImageApi = (file: File) =>
  upload<{ url: string }>('/giftbox/items/upload-image', file);

export const getCombinationRulesApi = (templateId: string) =>
  get<CombinationRule[]>(`/giftbox/templates/${templateId}/rules`);

export const createCombinationRuleApi = (
  templateId: string,
  data: Omit<CombinationRule, 'id' | 'templateId'>
) =>
  post<CombinationRule>(`/giftbox/templates/${templateId}/rules`, data);

export const updateCombinationRuleApi = (
  templateId: string,
  ruleId: string,
  data: Partial<Omit<CombinationRule, 'id' | 'templateId'>>
) =>
  put<CombinationRule>(`/giftbox/templates/${templateId}/rules/${ruleId}`, data);

export const deleteCombinationRuleApi = (templateId: string, ruleId: string) =>
  del<void>(`/giftbox/templates/${templateId}/rules/${ruleId}`);

export const getItemsByCategoryApi = (category: string) =>
  get<GiftboxItem[]>(`/giftbox/items/category/${category}`);

export const getCategoriesApi = () => get<string[]>('/giftbox/items/categories');
