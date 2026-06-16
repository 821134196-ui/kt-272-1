/**
 * 礼盒配置模块 API 契约
 * 包含所有礼盒相关接口的请求/响应类型定义
 */

import { ItemCategory } from '../../libs/giftbox-config/src/entities/giftbox-item.entity';
import { RuleType } from '../../libs/giftbox-config/src/entities/combination-rule.entity';
import { PaginationDto, PaginationResultDto, ResponseDto } from '@giftbox/common';

// ==================== 内容物 API ====================

/**
 * @api [GET] /api/admin/giftbox/items
 * @description 获取内容物列表
 * @role ADMIN, HR
 */
export interface GetItemsRequest extends PaginationDto {
  category?: ItemCategory;
  keyword?: string;
  isActive?: boolean;
}

export interface GetItemsResponse extends ResponseDto<PaginationResultDto<GiftboxItemDto>> {}

/**
 * @api [POST] /api/admin/giftbox/items
 * @description 创建内容物
 * @role ADMIN
 */
export interface CreateItemRequest {
  name: string;
  category: ItemCategory;
  description?: string;
  price: number;
  cost: number;
  stock: number;
  imageUrl?: string;
  supplierId?: string;
  isActive?: boolean;
}

export interface CreateItemResponse extends ResponseDto<GiftboxItemDto> {}

/**
 * @api [PUT] /api/admin/giftbox/items/:id
 * @description 更新内容物
 * @role ADMIN
 */
export interface UpdateItemRequest extends Partial<CreateItemRequest> {}
export interface UpdateItemResponse extends ResponseDto<GiftboxItemDto> {}

// ==================== 模板 API ====================

/**
 * @api [GET] /api/admin/giftbox/templates
 * @description 获取模板列表
 * @role ADMIN, HR, EMPLOYEE
 */
export interface GetTemplatesRequest extends PaginationDto {
  keyword?: string;
  isActive?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

export interface GetTemplatesResponse extends ResponseDto<PaginationResultDto<GiftboxTemplateDto>> {}

/**
 * @api [GET] /api/public/giftbox/templates
 * @description 公开获取可用模板列表（员工端）
 * @role PUBLIC
 */
export interface GetPublicTemplatesRequest extends PaginationDto {
  keyword?: string;
}

export interface GetPublicTemplatesResponse extends ResponseDto<PaginationResultDto<GiftboxTemplateDto>> {}

/**
 * @api [POST] /api/admin/giftbox/templates
 * @description 创建礼盒模板
 * @role ADMIN
 */
export interface CreateTemplateRequest {
  name: string;
  description?: string;
  basePrice: number;
  budgetLimit?: number;
  imageUrl?: string;
  category?: string;
  supportLogoCustomization: boolean;
  logoCustomizationPrice?: number;
  supportCardCustomization: boolean;
  cardCustomizationPrice?: number;
  cardMessageLimit?: number;
  isActive?: boolean;
  items: string[];
  rules: CreateRuleRequest[];
}

export interface CreateTemplateResponse extends ResponseDto<GiftboxTemplateDetailDto> {}

// ==================== 搭配规则 API ====================

/**
 * @api [POST] /api/admin/giftbox/templates/:id/rules
 * @description 添加搭配规则
 * @role ADMIN
 */
export interface CreateRuleRequest {
  name: string;
  description?: string;
  type: RuleType;
  itemIds: string[];
  minSelect?: number;
  maxSelect?: number;
  extraPrice?: number;
}

// ==================== 组合校验 API ====================

/**
 * @api [POST] /api/public/giftbox/validate
 * @description 校验礼盒组合并计算价格
 * @role PUBLIC, EMPLOYEE
 */
export interface ValidateCombinationRequest {
  templateId: string;
  selectedItemIds: string[];
  extraItemIds?: string[];
  enableLogoCustomization?: boolean;
  enableCardCustomization?: boolean;
  cardMessage?: string;
  budgetLimit?: number;
}

export interface ValidateCombinationResponse extends ResponseDto<CombinationValidationResultDto> {}

// ==================== DTO 定义 ====================

export interface GiftboxItemDto {
  id: string;
  name: string;
  category: ItemCategory;
  description: string;
  price: number;
  cost: number;
  stock: number;
  imageUrl: string;
  supplierId: string;
  isActive: boolean;
  createdAt: string;
}

export interface CombinationRuleDto {
  id: string;
  name: string;
  type: RuleType;
  description: string;
  items: GiftboxItemDto[];
  minSelect?: number;
  maxSelect?: number;
  extraPrice?: number;
}

export interface GiftboxTemplateDto {
  id: string;
  name: string;
  description: string;
  basePrice: number;
  budgetLimit?: number;
  imageUrl: string;
  supportLogoCustomization: boolean;
  logoCustomizationPrice: number;
  supportCardCustomization: boolean;
  cardCustomizationPrice: number;
  isActive: boolean;
  itemCount: number;
  ruleCount: number;
}

export interface GiftboxTemplateDetailDto extends GiftboxTemplateDto {
  items: GiftboxItemDto[];
  rules: CombinationRuleDto[];
}

export interface PriceBreakdownDto {
  basePrice: number;
  itemsTotal: number;
  extraItemsTotal: number;
  logoCustomizationPrice: number;
  cardCustomizationPrice: number;
  total: number;
  currency: string;
}

export interface CombinationValidationResultDto {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  priceBreakdown: PriceBreakdownDto;
  isWithinBudget: boolean;
  excessAmount?: number;
}
