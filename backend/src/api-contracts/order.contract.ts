/**
 * 企业订单与审批模块 API 契约
 */

import { OrderStatus, ApprovalStatus, PaginationDto, PaginationResultDto, ResponseDto } from '@giftbox/common';

// ==================== 订单 API ====================

/**
 * @api [GET] /api/admin/orders
 * @description 获取订单列表
 * @role ADMIN, HR, FINANCE
 */
export interface GetOrdersRequest extends PaginationDto {
  status?: OrderStatus;
  enterpriseId?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

export interface GetOrdersResponse extends ResponseDto<PaginationResultDto<EnterpriseOrderDto>> {}

/**
 * @api [GET] /api/admin/orders/:id
 * @description 获取订单详情
 * @role ADMIN, HR, FINANCE
 */
export interface GetOrderDetailResponse extends ResponseDto<EnterpriseOrderDetailDto> {}

/**
 * @api [POST] /api/admin/orders
 * @description 创建企业订单
 * @role ADMIN, HR
 */
export interface CreateOrderRequest {
  enterpriseId: string;
  templateId: string;
  name: string;
  description?: string;
  totalBudget: number;
  employeeIds: string[];
  items: Array<{
    employeeId: string;
    selectedItemIds: string[];
    addressId: string;
    enableLogoCustomization?: boolean;
    enableCardCustomization?: boolean;
    cardMessage?: string;
  }>;
  estimatedDeliveryDate?: string;
  remark?: string;
}

export interface CreateOrderResponse extends ResponseDto<{ orderId: string }> {}

/**
 * @api [POST] /api/admin/orders/:id/submit
 * @description 提交订单审批
 * @role ADMIN, HR
 */
export interface SubmitOrderApprovalResponse extends ResponseDto<{ approvalId: string }> {}

/**
 * @api [POST] /api/admin/orders/:id/batches
 * @description 创建分批发货批次
 * @role ADMIN
 */
export interface CreateBatchRequest {
  name: string;
  description?: string;
  orderItemIds: string[];
  estimatedShipDate?: string;
}

export interface CreateBatchResponse extends ResponseDto<{ batchId: string }> {}

/**
 * @api [GET] /api/admin/orders/:id/progress
 * @description 获取订单分批发货进度
 * @role ADMIN, HR, FINANCE
 */
export interface GetOrderProgressResponse extends ResponseDto<OrderProgressDto> {}

// ==================== 审批 API ====================

/**
 * @api [GET] /api/admin/approvals/pending
 * @description 获取待我审批列表
 * @role ADMIN, FINANCE, HR
 */
export interface GetPendingApprovalsRequest extends PaginationDto {
  businessType?: string;
}

export interface GetPendingApprovalsResponse extends ResponseDto<PaginationResultDto<ApprovalRecordDto>> {}

/**
 * @api [GET] /api/admin/approvals/history
 * @description 获取审批历史
 * @role ADMIN, FINANCE, HR
 */
export interface GetApprovalHistoryRequest extends PaginationDto {
  businessId?: string;
  businessType?: string;
}

export interface GetApprovalHistoryResponse extends ResponseDto<PaginationResultDto<ApprovalRecordDto>> {}

/**
 * @api [POST] /api/admin/approvals/:id/approve
 * @description 审批通过
 * @role ADMIN, FINANCE, HR
 */
export interface ApproveRequest {
  comment?: string;
}

export interface ApproveResponse extends ResponseDto<{ success: boolean }> {}

/**
 * @api [POST] /api/admin/approvals/:id/reject
 * @description 审批驳回
 * @role ADMIN, FINANCE, HR
 */
export interface RejectRequest {
  comment: string;
}

export interface RejectResponse extends ResponseDto<{ success: boolean }> {}

// ==================== 合同 API ====================

/**
 * @api [GET] /api/admin/contracts
 * @description 获取合同列表
 * @role ADMIN, FINANCE
 */
export interface GetContractsRequest extends PaginationDto {
  orderId?: string;
  status?: string;
}

export interface GetContractsResponse extends ResponseDto<PaginationResultDto<ContractDto>> {}

/**
 * @api [GET] /api/admin/contracts/:id
 * @description 获取合同详情
 * @role ADMIN, FINANCE
 */
export interface GetContractDetailResponse extends ResponseDto<ContractDetailDto> {}

// ==================== DTO 定义 ====================

export interface EnterpriseOrderDto {
  id: string;
  orderNo: string;
  name: string;
  enterpriseId: string;
  templateId: string;
  templateName: string;
  status: OrderStatus;
  totalAmount: number;
  totalBudget: number;
  itemCount: number;
  batchCount: number;
  createdAt: string;
  createdBy: string;
}

export interface OrderItemDto {
  id: string;
  orderId: string;
  employeeId: string;
  employeeName: string;
  templateId: string;
  selectedItemIds: string[];
  addressId: string;
  unitPrice: number;
  status: string;
  batchId?: string;
  enableLogoCustomization: boolean;
  enableCardCustomization: boolean;
}

export interface OrderBatchDto {
  id: string;
  orderId: string;
  name: string;
  description: string;
  status: string;
  quantity: number;
  shippedQuantity: number;
  estimatedShipDate: string;
  actualShipDate?: string;
  progressPercent: number;
}

export interface EnterpriseOrderDetailDto extends EnterpriseOrderDto {
  items: OrderItemDto[];
  batches: OrderBatchDto[];
  description: string;
  remark: string;
  estimatedDeliveryDate: string;
  budgetUsed: number;
  budgetRemaining: number;
}

export interface OrderProgressDto {
  orderId: string;
  orderNo: string;
  totalQuantity: number;
  shippedQuantity: number;
  deliveredQuantity: number;
  overallProgress: number;
  batches: Array<{
    id: string;
    name: string;
    status: string;
    quantity: number;
    shippedQuantity: number;
    progressPercent: number;
    items: Array<{
      id: string;
      employeeName: string;
      status: string;
      trackingNo?: string;
    }>;
  }>;
}

export interface ApprovalRecordDto {
  id: string;
  flowId: string;
  flowName: string;
  businessId: string;
  businessType: string;
  businessTitle: string;
  status: ApprovalStatus;
  currentStep: number;
  totalSteps: number;
  currentApproverRole: string;
  applicantId: string;
  applicantName: string;
  amount?: number;
  submitTime: string;
  approvalTime?: string;
  comment?: string;
}

export interface ContractDto {
  id: string;
  contractNo: string;
  orderId: string;
  orderNo: string;
  enterpriseId: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export interface ContractDetailDto extends ContractDto {
  items: Array<{
    name: string;
    description: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  paymentTerms: string;
  deliveryTerms: string;
  validFrom: string;
  validTo: string;
}
