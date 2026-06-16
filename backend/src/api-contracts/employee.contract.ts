/**
 * 员工地址模块 API 契约
 */

import { PaginationDto, PaginationResultDto, ResponseDto } from '@giftbox/common';

// ==================== 员工管理 API ====================

/**
 * @api [GET] /api/admin/employees
 * @description 获取员工列表（隐私脱敏）
 * @role ADMIN, HR
 */
export interface GetEmployeesRequest extends PaginationDto {
  department?: string;
  position?: string;
  keyword?: string;
  enterpriseId?: string;
}

export interface GetEmployeesResponse extends ResponseDto<PaginationResultDto<EmployeeDto>> {}

/**
 * @api [POST] /api/admin/employees/import
 * @description 批量导入员工（Excel/CSV）
 * @role ADMIN, HR
 */
export interface ImportEmployeesResponse extends ResponseDto<ImportResultDto> {}

/**
 * @api [GET] /api/admin/employees/import/template
 * @description 下载导入模板
 * @role ADMIN, HR
 */

/**
 * @api [POST] /api/admin/employees/:id/quota
 * @description 设置员工额度
 * @role ADMIN, HR
 */
export interface SetEmployeeQuotaRequest {
  personalQuota?: number;
  positionQuota?: number;
  departmentQuota?: number;
  effectiveDate?: string;
}

export interface SetEmployeeQuotaResponse extends ResponseDto<EmployeeQuotaDto> {}

/**
 * @api [POST] /api/admin/employees/batch-quota
 * @description 批量设置额度
 * @role ADMIN, HR
 */
export interface BatchSetQuotaRequest {
  type: 'department' | 'position' | 'personal';
  targetIds: string[];
  quota: number;
}

export interface BatchSetQuotaResponse extends ResponseDto<{ updated: number }> {}

// ==================== 地址管理 API ====================

/**
 * @api [GET] /api/admin/employees/addresses
 * @description 获取员工地址列表（管理员视角-脱敏）
 * @role ADMIN, HR
 */
export interface GetAddressesRequest extends PaginationDto {
  employeeId?: string;
  enterpriseId?: string;
}

export interface GetAddressesResponse extends ResponseDto<PaginationResultDto<EmployeeAddressDto>> {}

/**
 * @api [GET] /api/employee/self/addresses
 * @description 获取我的地址列表（员工视角-完整信息）
 * @role EMPLOYEE
 */
export interface GetMyAddressesResponse extends ResponseDto<EmployeeAddressFullDto[]> {}

/**
 * @api [POST] /api/employee/self/addresses
 * @description 新增地址
 * @role EMPLOYEE
 */
export interface CreateAddressRequest {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detailAddress: string;
  zipCode?: string;
  isDefault?: boolean;
}

export interface CreateAddressResponse extends ResponseDto<EmployeeAddressFullDto> {}

// ==================== 员工自助 API ====================

/**
 * @api [POST] /api/employee/self/giftbox/preview
 * @description 预览礼盒订单（计算总额、校验额度）
 * @role EMPLOYEE
 */
export interface PreviewGiftboxOrderRequest {
  templateId: string;
  selectedItemIds: string[];
  addressId: string;
  enableLogoCustomization?: boolean;
  enableCardCustomization?: boolean;
  cardMessage?: string;
}

export interface PreviewGiftboxOrderResponse extends ResponseDto<GiftboxOrderPreviewDto> {}

/**
 * @api [POST] /api/employee/self/giftbox/order
 * @description 提交礼盒自选订单
 * @role EMPLOYEE
 */
export interface SubmitGiftboxOrderRequest extends PreviewGiftboxOrderRequest {}
export interface SubmitGiftboxOrderResponse extends ResponseDto<{ orderId: string }> {}

// ==================== DTO 定义 ====================

export interface EmployeeDto {
  id: string;
  employeeNo: string;
  name: string;
  department: string;
  position: string;
  email: string;
  phone: string;
  enterpriseId: string;
  effectiveQuota: number;
  usedQuota: number;
  remainingQuota: number;
  isActive: boolean;
  createdAt: string;
}

export interface EmployeeQuotaDto {
  id: string;
  employeeId: string;
  personalQuota?: number;
  positionQuota?: number;
  departmentQuota?: number;
  effectiveQuota: number;
  usedQuota: number;
  remainingQuota: number;
  effectiveDate: string;
}

export interface EmployeeAddressDto {
  id: string;
  employeeId: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detailAddress: string;
  isDefault: boolean;
}

export interface EmployeeAddressFullDto extends EmployeeAddressDto {
  zipCode?: string;
}

export interface ImportResultDto {
  batchNo: string;
  totalCount: number;
  successCount: number;
  failedCount: number;
  skippedCount: number;
  errorDetails: Array<{
    rowIndex: number;
    employeeNo?: string;
    name?: string;
    phone?: string;
    errors: string[];
  }>;
  status: string;
  duration?: number;
}

export interface GiftboxOrderPreviewDto {
  totalAmount: number;
  availableQuota: number;
  remainingQuotaAfterOrder: number;
  isWithinQuota: boolean;
  excessAmount?: number;
  priceBreakdown: {
    basePrice: number;
    itemsTotal: number;
    extraItemsTotal: number;
    customizationPrice: number;
    total: number;
  };
}
