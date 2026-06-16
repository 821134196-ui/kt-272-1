/**
 * 发货与供应商模块 API 契约
 */

import { ShipmentStatus, PaginationDto, PaginationResultDto, ResponseDto } from '@giftbox/common';

// ==================== 发货 API ====================

/**
 * @api [GET] /api/admin/shipments
 * @description 获取发货单列表
 * @role ADMIN, SUPPLIER
 */
export interface GetShipmentsRequest extends PaginationDto {
  orderId?: string;
  status?: ShipmentStatus;
  supplierId?: string;
}

export interface GetShipmentsResponse extends ResponseDto<PaginationResultDto<ShipmentDto>> {}

/**
 * @api [GET] /api/admin/shipments/:id
 * @description 获取发货单详情
 * @role ADMIN, SUPPLIER
 */
export interface GetShipmentDetailResponse extends ResponseDto<ShipmentDetailDto> {}

/**
 * @api [GET] /api/admin/shipments/:id/progress
 * @description 获取分批发货进度聚合
 * @role ADMIN, SUPPLIER, HR
 */
export interface GetShipmentProgressResponse extends ResponseDto<ShipmentProgressDto> {}

/**
 * @api [POST] /api/admin/shipments/:id/batches
 * @description 创建分批发货批次
 * @role ADMIN, SUPPLIER
 */
export interface CreateShipmentBatchRequest {
  name: string;
  description?: string;
  itemIds: string[];
  estimatedShipDate?: string;
}

export interface CreateShipmentBatchResponse extends ResponseDto<{ batchId: string }> {}

// ==================== 物流单 API ====================

/**
 * @api [POST] /api/admin/shipping-labels/generate
 * @description 批量生成物流单
 * @role ADMIN, SUPPLIER
 */
export interface GenerateShippingLabelRequest {
  batchIds: string[];
  format: 'excel' | 'pdf' | 'print';
  courierCompany?: string;
}

export interface GenerateShippingLabelResponse extends ResponseDto<{
  downloadUrl: string;
  fileName: string;
  labelCount: number;
}> {}

// ==================== 物流跟踪 API ====================

/**
 * @api [GET] /api/admin/tracking/:trackingNo
 * @description 获取物流跟踪信息
 * @role ADMIN, SUPPLIER, EMPLOYEE
 */
export interface GetTrackingResponse extends ResponseDto<TrackingInfoDto> {}

// ==================== 缺货替换 API ====================

/**
 * @api [GET] /api/admin/stock-replacements
 * @description 获取缺货替换列表
 * @role ADMIN, SUPPLIER
 */
export interface GetStockReplacementsRequest extends PaginationDto {
  status?: string;
}

export interface GetStockReplacementsResponse extends ResponseDto<PaginationResultDto<StockReplacementDto>> {}

/**
 * @api [POST] /api/admin/stock-replacements
 * @description 创建缺货替换申请
 * @role SUPPLIER
 */
export interface CreateStockReplacementRequest {
  shipmentId: string;
  itemId: string;
  itemName: string;
  reason: string;
  suggestedReplacementId?: string;
}

export interface CreateStockReplacementResponse extends ResponseDto<{ replacementId: string }> {}

/**
 * @api [POST] /api/admin/stock-replacements/:id/approve
 * @description 审批缺货替换
 * @role ADMIN
 */
export interface ApproveStockReplacementRequest {
  approved: boolean;
  comment?: string;
  replacementItemId?: string;
}

// ==================== 供应商 API ====================

/**
 * @api [GET] /api/supplier/orders/pending
 * @description 获取待接单列表
 * @role SUPPLIER
 */
export interface GetPendingSupplierOrdersRequest extends PaginationDto {}

export interface GetPendingSupplierOrdersResponse extends ResponseDto<PaginationResultDto<SupplierOrderDto>> {}

/**
 * @api [POST] /api/supplier/orders/:id/accept
 * @description 接单
 * @role SUPPLIER
 */
export interface AcceptOrderResponse extends ResponseDto<{ success: boolean }> {}

/**
 * @api [GET] /api/supplier/production
 * @description 获取生产计划列表
 * @role SUPPLIER
 */
export interface GetProductionPlansRequest extends PaginationDto {
  status?: string;
}

export interface GetProductionPlansResponse extends ResponseDto<PaginationResultDto<ProductionPlanDto>> {}

// ==================== DTO 定义 ====================

export interface ShipmentDto {
  id: string;
  shipmentNo: string;
  orderId: string;
  orderNo: string;
  supplierId: string;
  supplierName: string;
  status: ShipmentStatus;
  totalQuantity: number;
  shippedQuantity: number;
  deliveredQuantity: number;
  progressPercent: number;
  batchCount: number;
  createdAt: string;
}

export interface ShipmentBatchDto {
  id: string;
  shipmentId: string;
  name: string;
  status: ShipmentStatus;
  quantity: number;
  shippedQuantity: number;
  progressPercent: number;
  estimatedShipDate: string;
  actualShipDate?: string;
  courierCompany?: string;
  trackingNos?: string[];
}

export interface ShipmentDetailDto extends ShipmentDto {
  batches: ShipmentBatchDto[];
  items: Array<{
    id: string;
    orderItemId: string;
    employeeName: string;
    itemNames: string[];
    address: string;
    phone: string;
    status: ShipmentStatus;
    trackingNo?: string;
    batchId?: string;
  }>;
}

export interface ShipmentProgressDto {
  shipmentId: string;
  shipmentNo: string;
  totalQuantity: number;
  shippedQuantity: number;
  deliveredQuantity: number;
  overallProgress: number;
  statusSummary: Record<ShipmentStatus, number>;
  batches: Array<{
    id: string;
    name: string;
    status: ShipmentStatus;
    quantity: number;
    shippedQuantity: number;
    progressPercent: number;
    estimatedShipDate: string;
    actualShipDate?: string;
  }>;
}

export interface ShippingLabelDto {
  id: string;
  batchId: string;
  trackingNo: string;
  courierCompany: string;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  weight?: number;
  createdAt: string;
}

export interface TrackingEventDto {
  time: string;
  status: string;
  location: string;
  description: string;
}

export interface TrackingInfoDto {
  trackingNo: string;
  courierCompany: string;
  status: string;
  estimatedDelivery?: string;
  events: TrackingEventDto[];
}

export interface StockReplacementDto {
  id: string;
  requestNo: string;
  shipmentId: string;
  originalItemId: string;
  originalItemName: string;
  replacementItemId?: string;
  replacementItemName?: string;
  reason: string;
  status: string;
  suggestedBySupplier: boolean;
  priceDifference?: number;
  approverId?: string;
  approverComment?: string;
  createdAt: string;
  approvedAt?: string;
}

export interface SupplierOrderDto {
  id: string;
  orderNo: string;
  orderName: string;
  enterpriseName: string;
  totalAmount: number;
  totalQuantity: number;
  items: Array<{
    itemId: string;
    itemName: string;
    quantity: number;
  }>;
  expectedDeliveryDate: string;
  createdAt: string;
}

export interface ProductionPlanDto {
  id: string;
  planNo: string;
  shipmentId: string;
  orderNo: string;
  status: string;
  totalQuantity: number;
  completedQuantity: number;
  progressPercent: number;
  expectedCompleteDate: string;
  actualCompleteDate?: string;
  items: Array<{
    itemId: string;
    itemName: string;
    requiredQuantity: number;
    producedQuantity: number;
    stockQuantity: number;
  }>;
}
