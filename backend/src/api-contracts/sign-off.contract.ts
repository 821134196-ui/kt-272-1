/**
 * @file 签收管理API契约
 * @description 包含签收相关的所有REST API请求/响应类型定义
 * @openapi 3.0
 */

import { SignOffStatus, DamageSeverity } from '@giftbox/after-sales';

/**
 * 签收状态枚举
 * @enum {string}
 */
export { SignOffStatus, DamageSeverity };

/**
 * 创建签收请求
 * @typedef {Object} CreateSignOffRequest
 * @property {string} shipmentId - 发货单ID
 * @property {string} trackingNumber - 运单号
 * @property {string} employeeId - 员工ID
 * @property {string} employeeName - 员工姓名
 * @property {SignOffStatus} signOffStatus - 签收状态
 * @property {string} [remark] - 签收备注
 * @property {DamageSeverity} [damageSeverity] - 破损程度（破损签收时必填）
 * @property {string} [damageDescription] - 破损描述
 * @property {string[]} [damagePhotos] - 破损照片URL列表（破损签收时必填）
 * @property {string} [rejectReason] - 拒收原因（拒收时必填）
 */
export interface CreateSignOffRequest {
  shipmentId: string;
  trackingNumber: string;
  employeeId: string;
  employeeName: string;
  signOffStatus: SignOffStatus;
  remark?: string;
  damageSeverity?: DamageSeverity;
  damageDescription?: string;
  damagePhotos?: string[];
  rejectReason?: string;
}

/**
 * 签收记录响应
 * @typedef {Object} SignOffResponse
 * @property {string} id - 主键ID
 * @property {string} shipmentId - 发货单ID
 * @property {string} trackingNumber - 运单号
 * @property {string} employeeId - 员工ID
 * @property {string} employeeName - 员工姓名
 * @property {SignOffStatus} signOffStatus - 签收状态
 * @property {Date} signOffTime - 签收时间
 * @property {string} [remark] - 签收备注
 * @property {DamageSeverity} [damageSeverity] - 破损程度
 * @property {string} [damageDescription] - 破损描述
 * @property {string[]} [damagePhotos] - 破损照片URL列表
 * @property {string} [rejectReason] - 拒收原因
 * @property {boolean} hasAfterSales - 是否已发起售后
 * @property {string} [afterSalesRequestId] - 关联的售后申请ID
 * @property {Date} createdAt - 创建时间
 * @property {Date} updatedAt - 更新时间
 */
export interface SignOffResponse {
  id: string;
  shipmentId: string;
  trackingNumber: string;
  employeeId: string;
  employeeName: string;
  signOffStatus: SignOffStatus;
  signOffTime: Date;
  remark?: string;
  damageSeverity?: DamageSeverity;
  damageDescription?: string;
  damagePhotos?: string[];
  rejectReason?: string;
  hasAfterSales: boolean;
  afterSalesRequestId?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * 签收统计响应
 * @typedef {Object} SignOffStatisticsResponse
 * @property {number} total - 总签收数
 * @property {number} normal - 正常签收数
 * @property {number} damaged - 破损签收数
 * @property {number} rejected - 拒收数
 * @property {number} withAfterSales - 已发起售后数
 */
export interface SignOffStatisticsResponse {
  total: number;
  normal: number;
  damaged: number;
  rejected: number;
  withAfterSales: number;
}

/**
 * 签收查询参数
 * @typedef {Object} SignOffQueryParams
 * @property {string} [enterpriseId] - 企业ID
 * @property {string} [employeeId] - 员工ID
 * @property {string} [shipmentId] - 发货单ID
 * @property {string} [trackingNumber] - 运单号
 * @property {string} [keyword] - 关键词搜索
 * @property {number} [page=1] - 页码
 * @property {number} [pageSize=10] - 每页条数
 */
export interface SignOffQueryParams {
  enterpriseId?: string;
  employeeId?: string;
  shipmentId?: string;
  trackingNumber?: string;
  keyword?: string;
  page?: number;
  pageSize?: number;
}

/**
 * @openapi
 * /api/employee/sign-offs:
 *   post:
 *     summary: 确认签收
 *     tags: [员工端-签收管理]
 *     security:
 *       - Bearer: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateSignOffRequest'
 *     responses:
 *       201:
 *         description: 签收成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SignOffResponse'
 *       400:
 *         description: 参数错误或已签收
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @openapi
 * /api/employee/sign-offs/{id}:
 *   get:
 *     summary: 获取签收记录详情
 *     tags: [员工端-签收管理]
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: 签收记录ID
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SignOffResponse'
 *       404:
 *         description: 记录不存在
 */

/**
 * @openapi
 * /api/employee/sign-offs:
 *   get:
 *     summary: 获取签收记录列表
 *     tags: [员工端-签收管理]
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: query
 *         name: enterpriseId
 *         schema:
 *           type: string
 *         description: 企业ID
 *       - in: query
 *         name: employeeId
 *         schema:
 *           type: string
 *         description: 员工ID
 *       - in: query
 *         name: keyword
 *         schema:
 *           type: string
 *         description: 关键词搜索
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *           default: 1
 *       - in: query
 *         name: pageSize
 *         schema:
 *           type: number
 *           default: 10
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PaginatedResponse<SignOffResponse>'
 */

/**
 * @openapi
 * /api/employee/sign-offs/employee/{employeeId}/statistics:
 *   get:
 *     summary: 获取员工签收统计
 *     tags: [员工端-签收管理]
 *     security:
 *       - Bearer: []
 *     parameters:
 *       - in: path
 *         name: employeeId
 *         required: true
 *         schema:
 *           type: string
 *         description: 员工ID
 *     responses:
 *       200:
 *         description: 获取成功
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SignOffStatisticsResponse'
 */
