/**
 * @file 售后管理API契约
 * @description 包含售后相关的所有REST API请求/响应类型定义
 * @openapi 3.0
 */

import {
  AfterSalesType,
  AfterSalesStatus,
  ReturnStatus,
} from '@giftbox/after-sales';

/**
 * 售后类型枚举
 * @enum {string}
 */
export { AfterSalesType, AfterSalesStatus, ReturnStatus };

/**
 * 售后明细项
 * @typedef {Object} AfterSalesItemRequest
 * @property {string} giftboxItemId - 礼盒项ID
 * @property {string} productName - 商品名称
 * @property {string} [sku] - 商品SKU
 * @property {string} [productImage] - 商品图片
 * @property {number} quantity - 数量
 * @property {number} unitPrice - 单价（元）
 * @property {string} [problemDescription] - 问题描述
 * @property {string[]} [problemPhotos] - 问题照片URL列表
 */
export interface AfterSalesItemRequest {
  giftboxItemId: string;
  productName: string;
  sku?: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  problemDescription?: string;
  problemPhotos?: string[];
}

/**
 * 创建售后申请请求
 * @typedef {Object} CreateAfterSalesRequest
 * @property {string} orderId - 订单ID
 * @property {string} orderNo - 订单编号
 * @property {string} shipmentId - 发货单ID
 * @property {string} employeeId - 员工ID
 * @property {string} employeeName - 员工姓名
 * @property {AfterSalesType} type - 售后类型
 * @property {string} problemDescription - 问题描述
 * @property {string[]} [evidencePhotos] - 凭证照片URL列表
 * @property {AfterSalesItemRequest[]} items - 售后明细列表
 * @property {string} [signOffId] - 关联签收记录ID
 */
export interface CreateAfterSalesRequest {
  orderId: string;
  orderNo: string;
  shipmentId: string;
  employeeId: string;
  employeeName: string;
  type: AfterSalesType;
  problemDescription: string;
  evidencePhotos?: string[];
  items: AfterSalesItemRequest[];
  signOffId?: string;
}

/**
 * 审批通过请求
 * @typedef {Object} ApproveAfterSalesRequest
 * @property {string} requestId - 售后申请ID
 * @property {string} approverId - 审批人ID
 * @property {string} approverName - 审批人姓名
 * @property {string} [approvalComment] - 审批意见
 */
export interface ApproveAfterSalesRequest {
  requestId: string;
  approverId: string;
  approverName: string;
  approvalComment?: string;
}

/**
 * 驳回请求
 * @typedef {Object} RejectAfterSalesRequest
 * @property {string} requestId - 售后申请ID
 * @property {string} approverId - 审批人ID
 * @property {string} approverName - 审批人姓名
 * @property {string} rejectReason - 驳回原因
 */
export interface RejectAfterSalesRequest {
  requestId: string;
  approverId: string;
  approverName: string;
  rejectReason: string;
}

/**
 * 处理退款请求
 * @typedef {Object} ProcessRefundRequest
 * @property {string} requestId - 售后申请ID
 * @property {number} refundAmount - 退款金额（元）
 * @property {string} operatorId - 操作人ID
 * @property {string} operatorName - 操作人姓名
 */
export interface ProcessRefundRequest {
  requestId: string;
  refundAmount: number;
  operatorId: string;
  operatorName: string;
}

/**
 * 完成退款请求
 * @typedef {Object} CompleteRefundRequest
 * @property {string} requestId - 售后申请ID
 * @property {string} refundTransactionNo - 退款凭证号
 * @property {string} operatorId - 操作人ID
 * @property {string} operatorName - 操作人姓名
 */
export interface CompleteRefundRequest {
  requestId: string;
  refundTransactionNo: string;
  operatorId: string;
  operatorName: string;
}

/**
 * 创建补发/换货发货单请求
 * @typedef {Object} ReissueShipmentRequest
 * @property {string} requestId - 售后申请ID
 * @property {string} newShipmentId - 新发货单ID
 * @property {string} newTrackingNumber - 新运单号
 * @property {string} operatorId - 操作人ID
 * @property {string} operatorName - 操作人姓名
 */
export interface ReissueShipmentRequest {
  requestId: string;
  newShipmentId: string;
  newTrackingNumber: string;
  operatorId: string;
  operatorName: string;
}

/**
 * 创建退货物流请求
 * @typedef {Object} CreateReturnShipmentRequest
 * @property {string} requestId - 售后申请ID
 * @property {string} returnTrackingNumber - 退货运单号
 * @property {string} operatorId - 操作人ID
 * @property {string} operatorName - 操作人姓名
 */
export interface CreateReturnShipmentRequest {
  requestId: string;
  returnTrackingNumber: string;
  operatorId: string;
  operatorName: string;
}

/**
 * 签收退货请求
 * @typedef {Object} ReceiveReturnRequest
 * @property {string} requestId - 售后申请ID
 * @property {string} [inspectionRemark] - 验货备注
 * @property {string} operatorId - 操作人ID
 * @property {string} operatorName - 操作人姓名
 */
export interface ReceiveReturnRequest {
  requestId: string;
  inspectionRemark?: string;
  operatorId: string;
  operatorName: string;
}

/**
 * 关闭售后请求
 * @typedef {Object} CloseAfterSalesRequest
 * @property {string} requestId - 售后申请ID
 * @property {string} closeReason - 关闭原因
 * @property {string} operatorId - 操作人ID
 * @property {string} operatorName - 操作人姓名
 */
export interface CloseAfterSalesRequest {
  requestId: string;
  closeReason: string;
  operatorId: string;
  operatorName: string;
}

/**
 * 售后明细响应
 * @typedef {Object} AfterSalesItemResponse
 * @property {string} id - 主键ID
 * @property {string} giftboxItemId - 礼盒项ID
 * @property {string} productName - 商品名称
 * @property {string} [sku] - 商品SKU
 * @property {string} [productImage] - 商品图片
 * @property {number} quantity - 数量
 * @property {number} unitPrice - 单价（元）
 * @property {number} subtotal - 小计金额（元）
 * @property {string} [problemDescription] - 问题描述
 * @property {string[]} [problemPhotos] - 问题照片URL列表
 */
export interface AfterSalesItemResponse {
  id: string;
  giftboxItemId: string;
  productName: string;
  sku?: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  problemDescription?: string;
  problemPhotos?: string[];
}

/**
 * 售后申请响应
 * @typedef {Object} AfterSalesResponse
 * @property {string} id - 主键ID
 * @property {string} requestNo - 售后单号
 * @property {string} orderId - 订单ID
 * @property {string} orderNo - 订单编号
 * @property {string} shipmentId - 发货单ID
 * @property {string} employeeId - 员工ID
 * @property {string} employeeName - 员工姓名
 * @property {AfterSalesType} type - 售后类型
 * @property {AfterSalesStatus} status - 售后状态
 * @property {string} problemDescription - 问题描述
 * @property {string[]} [evidencePhotos] - 凭证照片URL列表
 * @property {Date} applyTime - 申请时间
 * @property {string} [approverId] - 审批人ID
 * @property {string} [approverName] - 审批人姓名
 * @property {Date} [approveTime] - 审批时间
 * @property {string} [approvalComment] - 审批意见
 * @property {string} [rejectReason] - 驳回原因
 * @property {number} [refundAmount] - 退款金额（元）
 * @property {string} [refundTime] - 退款时间
 * @property {string} [refundTransactionNo] - 退款凭证号
 * @property {string} [newShipmentId] - 新发货单ID
 * @property {string} [newTrackingNumber] - 新运单号
 * @property {ReturnStatus} returnStatus - 退货状态
 * @property {string} [returnTrackingNumber] - 退货运单号
 * @property {Date} [returnReceivedTime] - 退货签收时间
 * @property {string} [inspectionRemark] - 验货备注
 * @property {Date} [completedTime] - 完成时间
 * @property {string} [closeReason] - 关闭原因
 * @property {AfterSalesItemResponse[]} items - 售后明细列表
 * @property {Array} [statusHistory] - 状态变更历史
 */
export interface AfterSalesResponse {
  id: string;
  requestNo: string;
  orderId: string;
  orderNo: string;
  shipmentId: string;
  employeeId: string;
  employeeName: string;
  type: AfterSalesType;
  status: AfterSalesStatus;
  problemDescription: string;
  evidencePhotos?: string[];
  applyTime: Date;
  approverId?: string;
  approverName?: string;
  approveTime?: Date;
  approvalComment?: string;
  rejectReason?: string;
  refundAmount?: number;
  refundTime?: string;
  refundTransactionNo?: string;
  newShipmentId?: string;
  newTrackingNumber?: string;
  returnStatus: ReturnStatus;
  returnTrackingNumber?: string;
  returnReceivedTime?: Date;
  inspectionRemark?: string;
  completedTime?: Date;
  closeReason?: string;
  items: AfterSalesItemResponse[];
  statusHistory?: Array<{
    from: AfterSalesStatus;
    to: AfterSalesStatus;
    operator: string;
    operatorName: string;
    timestamp: Date;
    remark?: string;
  }>;
}

/**
 * 售后统计响应
 * @typedef {Object} AfterSalesStatisticsResponse
 * @property {number} total - 总数
 * @property {number} pending - 待审批数
 * @property {number} processing - 处理中数
 * @property {number} approved - 已批准数
 * @property {number} rejected - 已拒绝数
 * @property {number} completed - 已完成数
 * @property {number} closed - 已关闭数
 * @property {number} totalRefundAmount - 总退款金额（元）
 */
export interface AfterSalesStatisticsResponse {
  total: number;
  pending: number;
  processing: number;
  approved: number;
  rejected: number;
  completed: number;
  closed: number;
  totalRefundAmount: number;
}

/**
 * 可用操作响应
 * @typedef {Object} AfterSalesActionResponse
 * @property {string} key - 操作键
 * @property {string} name - 操作名称
 * @property {string} description - 操作描述
 * @property {AfterSalesStatus[]} fromStatus - 起始状态
 * @property {AfterSalesStatus} toStatus - 目标状态
 */
export interface AfterSalesActionResponse {
  key: string;
  name: string;
  description: string;
  fromStatus: AfterSalesStatus[];
  toStatus: AfterSalesStatus;
}

/**
 * 状态转换验证请求
 * @typedef {Object} ValidateTransitionRequest
 * @property {AfterSalesStatus} currentStatus - 当前状态
 * @property {string} action - 操作
 * @property {AfterSalesType} afterSalesType - 售后类型
 */
export interface ValidateTransitionRequest {
  currentStatus: AfterSalesStatus;
  action: string;
  afterSalesType: AfterSalesType;
}

/**
 * 状态转换验证响应
 * @typedef {Object} ValidateTransitionResponse
 * @property {boolean} valid - 是否合法
 * @property {AfterSalesStatus} [targetStatus] - 目标状态
 * @property {string} [message] - 消息
 */
export interface ValidateTransitionResponse {
  valid: boolean;
  targetStatus?: AfterSalesStatus;
  message?: string;
}

/**
 * 退货物流信息响应
 * @typedef {Object} ReturnTrackingResponse
 * @property {ReturnStatus} returnStatus - 退货状态
 * @property {string} [returnTrackingNumber] - 退货运单号
 * @property {Date} [returnReceivedTime] - 退货签收时间
 * @property {string} [inspectionRemark] - 验货备注
 * @property {Array} statusHistory - 状态历史
 */
export interface ReturnTrackingResponse {
  returnStatus: ReturnStatus;
  returnTrackingNumber?: string;
  returnReceivedTime?: Date;
  inspectionRemark?: string;
  statusHistory: any[];
}

/**
 * 换货/补发货运信息响应
 * @typedef {Object} ExchangeShipmentResponse
 * @property {string} [newShipmentId] - 新发货单ID
 * @property {string} [newTrackingNumber] - 新运单号
 * @property {AfterSalesStatus} status - 售后状态
 */
export interface ExchangeShipmentResponse {
  newShipmentId?: string;
  newTrackingNumber?: string;
  status: AfterSalesStatus;
}

/**
 * 售后查询参数
 * @typedef {Object} AfterSalesQueryParams
 * @property {string} [enterpriseId] - 企业ID
 * @property {string} [employeeId] - 员工ID
 * @property {AfterSalesType} [type] - 售后类型
 * @property {AfterSalesStatus} [status] - 售后状态
 * @property {string} [startDate] - 开始日期（YYYY-MM-DD）
 * @property {string} [endDate] - 结束日期（YYYY-MM-DD）
 * @property {string} [keyword] - 关键词搜索
 * @property {number} [page=1] - 页码
 * @property {number} [pageSize=10] - 每页条数
 */
export interface AfterSalesQueryParams {
  enterpriseId?: string;
  employeeId?: string;
  type?: AfterSalesType;
  status?: AfterSalesStatus;
  startDate?: string;
  endDate?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

/**
 * @openapi
 * /api/admin/after-sales:
 *   post:
 *     summary: 创建售后申请
 *     tags: [管理端-售后管理]
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateAfterSalesRequest'
 *     responses:
 *       201:
 *         description: 创建成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AfterSalesResponse'
 *       400:
 *         description: 参数错误
 */

/**
 * @openapi
 * /api/admin/after-sales:
 *   get:
 *     summary: 获取售后申请列表
 *     tags: [管理端-售后管理]
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: query
 *         name: enterpriseId
 *         schema:
 *           type: string
 *       - in: query
 *         name: employeeId
 *         schema:
 *           type: string
 *       - in: query
 *         name: type
 *         schema:
 *           $ref: '#/components/schemas/AfterSalesType'
 *       - in: query
 *         name: status
 *         schema:
 *           $ref: '#/components/schemas/AfterSalesStatus'
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse<AfterSalesResponse>'
 */

/**
 * @openapi
 * /api/admin/after-sales/approve:
 *   post:
 *     summary: 审批通过售后申请
 *     tags: [管理端-售后管理]
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApproveAfterSalesRequest'
 *     responses:
 *       200:
 *         description: 审批成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AfterSalesResponse'
 *       400:
 *         description: 状态不允许
 */

/**
 * @openapi
 * /api/admin/after-sales/reject:
 *   post:
 *     summary: 驳回售后申请
 *     tags: [管理端-售后管理]
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RejectAfterSalesRequest'
 *     responses:
 *       200:
 *         description: 驳回成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AfterSalesResponse'
 *       400:
 *         description: 状态不允许
 */

/**
 * @openapi
 * /api/admin/after-sales/refund/process:
 *   post:
 *     summary: 开始退款
 *     tags: [管理端-售后管理]
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProcessRefundRequest'
 *     responses:
 *       200:
 *         description: 操作成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AfterSalesResponse'
 *       400:
 *         description: 状态不允许或类型不支持
 */

/**
 * @openapi
 * /api/admin/after-sales/refund/complete:
 *   post:
 *     summary: 完成退款
 *     tags: [管理端-售后管理]
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CompleteRefundRequest'
 *     responses:
 *       200:
 *         description: 操作成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AfterSalesResponse'
 *       400:
 *         description: 状态不允许
 */

/**
 * @openapi
 * /api/admin/after-sales/statistics/summary:
 *   get:
 *     summary: 获取售后统计数据
 *     tags: [管理端-售后管理]
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: query
 *         name: enterpriseId
 *         schema:
 *           type: string
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AfterSalesStatisticsResponse'
 */
