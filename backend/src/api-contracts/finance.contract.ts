/**
 * 财务与售后模块 API 契约
 */

import { PaginationDto, PaginationResultDto, ResponseDto } from '@giftbox/common';

// ==================== 发票 API ====================

/**
 * @api [GET] /api/admin/finance/invoices
 * @description 获取发票列表
 * @role ADMIN, FINANCE
 */
export interface GetInvoicesRequest extends PaginationDto {
  status?: string;
  orderId?: string;
  invoiceType?: string;
}

export interface GetInvoicesResponse extends ResponseDto<PaginationResultDto<InvoiceDto>> {}

/**
 * @api [POST] /api/admin/finance/invoices
 * @description 申请发票
 * @role ADMIN, FINANCE
 */
export interface CreateInvoiceRequest {
  orderId: string;
  invoiceType: 'SPECIAL' | 'NORMAL';
  titleType: 'ENTERPRISE' | 'PERSONAL';
  title: string;
  taxNo?: string;
  address?: string;
  phone?: string;
  bankName?: string;
  bankAccount?: string;
  amount: number;
  remark?: string;
}

export interface CreateInvoiceResponse extends ResponseDto<{ invoiceId: string }> {}

/**
 * @api [GET] /api/admin/finance/invoices/:id
 * @description 获取发票详情
 * @role ADMIN, FINANCE
 */
export interface GetInvoiceDetailResponse extends ResponseDto<InvoiceDetailDto> {}

// ==================== 对账 API ====================

/**
 * @api [GET] /api/admin/finance/reconciliations
 * @description 获取对账列表
 * @role ADMIN, FINANCE
 */
export interface GetReconciliationsRequest extends PaginationDto {
  status?: string;
  supplierId?: string;
  startDate?: string;
  endDate?: string;
}

export interface GetReconciliationsResponse extends ResponseDto<PaginationResultDto<ReconciliationDto>> {}

/**
 * @api [POST] /api/admin/finance/reconciliations
 * @description 创建对账
 * @role FINANCE
 */
export interface CreateReconciliationRequest {
  supplierId: string;
  startDate: string;
  endDate: string;
  orderIds: string[];
}

export interface CreateReconciliationResponse extends ResponseDto<{ reconciliationId: string }> {}

// ==================== 分摊 API ====================

/**
 * @api [GET] /api/admin/finance/allocations
 * @description 获取成本分摊列表
 * @role ADMIN, FINANCE
 */
export interface GetCostAllocationsRequest extends PaginationDto {
  status?: string;
  orderId?: string;
  period?: string;
}

export interface GetCostAllocationsResponse extends ResponseDto<PaginationResultDto<CostAllocationDto>> {}

/**
 * @api [POST] /api/admin/finance/allocations
 * @description 创建成本分摊
 * @role FINANCE
 */
export interface CreateCostAllocationRequest {
  orderId: string;
  allocationMethod: 'BY_HEADCOUNT' | 'BY_RATIO' | 'CUSTOM';
  period: string;
  customRatios?: Array<{
    departmentId: string;
    departmentName: string;
    ratio: number;
  }>;
}

export interface CreateCostAllocationResponse extends ResponseDto<{ allocationId: string }> {}

/**
 * @api [GET] /api/admin/finance/allocations/:id/preview
 * @description 预览分摊结果
 * @role FINANCE
 */
export interface PreviewCostAllocationResponse extends ResponseDto<CostAllocationPreviewDto> {}

// ==================== 签收 API ====================

/**
 * @api [GET] /api/employee/sign-offs/pending
 * @description 获取待签收列表
 * @role EMPLOYEE
 */
export interface GetPendingSignOffsRequest extends PaginationDto {}

export interface GetPendingSignOffsResponse extends ResponseDto<PaginationResultDto<PendingSignOffDto>> {}

/**
 * @api [POST] /api/employee/sign-offs/:id
 * @description 确认签收
 * @role EMPLOYEE
 */
export interface CreateSignOffRequest {
  signOffStatus: 'NORMAL' | 'DAMAGED' | 'REJECTED';
  damageSeverity?: 'MINOR' | 'MODERATE' | 'SEVERE';
  damagePhotos?: string[];
  rejectReason?: string;
  remark?: string;
}

export interface CreateSignOffResponse extends ResponseDto<{ signOffId: string }> {}

// ==================== 售后 API ====================

/**
 * @api [GET] /api/employee/after-sales
 * @description 获取我的售后申请
 * @role EMPLOYEE
 */
export interface GetMyAfterSalesRequest extends PaginationDto {
  status?: string;
}

export interface GetMyAfterSalesResponse extends ResponseDto<PaginationResultDto<AfterSalesDto>> {}

/**
 * @api [GET] /api/admin/after-sales
 * @description 获取所有售后申请
 * @role ADMIN, HR
 */
export interface GetAfterSalesRequest extends PaginationDto {
  status?: string;
  type?: string;
}

export interface GetAfterSalesResponse extends ResponseDto<PaginationResultDto<AfterSalesDto>> {}

/**
 * @api [POST] /api/employee/after-sales
 * @description 提交售后申请
 * @role EMPLOYEE
 */
export interface CreateAfterSalesRequest {
  orderItemId: string;
  signOffId?: string;
  type: 'REISSUE_DAMAGED' | 'REISSUE_WRONG' | 'EXCHANGE' | 'RETURN_REFUND';
  reason: string;
  description: string;
  photos?: string[];
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
  }>;
}

export interface CreateAfterSalesResponse extends ResponseDto<{ requestId: string }> {}

/**
 * @api [POST] /api/admin/after-sales/:id/approve
 * @description 审批售后申请
 * @role ADMIN
 */
export interface ApproveAfterSalesRequest {
  approved: boolean;
  comment?: string;
  refundAmount?: number;
}

// ==================== DTO 定义 ====================

export interface InvoiceDto {
  id: string;
  invoiceNo: string;
  orderId: string;
  orderNo: string;
  invoiceType: string;
  titleType: string;
  title: string;
  amount: number;
  taxAmount: number;
  status: string;
  createdAt: string;
  issuedAt?: string;
}

export interface InvoiceDetailDto extends InvoiceDto {
  taxNo?: string;
  address?: string;
  phone?: string;
  bankName?: string;
  bankAccount?: string;
  invoiceUrl?: string;
  items: Array<{
    name: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    taxRate: number;
    taxAmount: number;
  }>;
}

export interface ReconciliationDto {
  id: string;
  reconciliationNo: string;
  supplierId: string;
  supplierName: string;
  startDate: string;
  endDate: string;
  orderCount: number;
  totalAmount: number;
  matchedAmount: number;
  diffAmount: number;
  status: string;
  createdAt: string;
}

export interface CostAllocationDto {
  id: string;
  allocationNo: string;
  orderId: string;
  orderNo: string;
  totalAmount: number;
  allocationMethod: string;
  period: string;
  status: string;
  createdAt: string;
}

export interface CostAllocationPreviewDto extends CostAllocationDto {
  allocations: Array<{
    departmentId: string;
    departmentName: string;
    headcount?: number;
    ratio: number;
    amount: number;
  }>;
}

export interface PendingSignOffDto {
  id: string;
  orderItemId: string;
  orderNo: string;
  templateName: string;
  itemNames: string[];
  trackingNo: string;
  courierCompany: string;
  estimatedDelivery: string;
  createdAt: string;
}

export interface AfterSalesDto {
  id: string;
  requestNo: string;
  orderItemId: string;
  orderNo: string;
  employeeId: string;
  employeeName: string;
  type: string;
  reason: string;
  status: string;
  amount?: number;
  refundAmount?: number;
  createdAt: string;
  currentStep: string;
}

export interface AfterSalesDetailDto extends AfterSalesDto {
  description: string;
  photos: string[];
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  statusHistory: Array<{
    status: string;
    time: string;
    operator: string;
    comment?: string;
  }>;
}
