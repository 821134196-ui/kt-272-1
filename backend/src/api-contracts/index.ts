/**
 * API 契约统一导出
 * 所有模块的接口类型定义在此统一导出，供前后端共享使用
 */

export * from './common.contract';
export * from './giftbox.contract';
export * from './employee.contract';
export * from './order.contract';
export * from './shipment.contract';
export * from './finance.contract';

/**
 * API 路由前缀常量
 */
export const API_PREFIX = {
  ADMIN: '/api/admin',
  EMPLOYEE: '/api/employee',
  SUPPLIER: '/api/supplier',
  PUBLIC: '/api/public',
  AUTH: '/api/auth',
} as const;

/**
 * 业务模块 API 路径
 */
export const API_PATHS = {
  // 认证模块
  AUTH_LOGIN: `${API_PREFIX.AUTH}/login`,
  AUTH_REGISTER: `${API_PREFIX.AUTH}/register`,
  AUTH_PROFILE: `${API_PREFIX.AUTH}/profile`,

  // 礼盒模块 - 管理员
  ADMIN_GIFTBOX_ITEMS: `${API_PREFIX.ADMIN}/giftbox/items`,
  ADMIN_GIFTBOX_TEMPLATES: `${API_PREFIX.ADMIN}/giftbox/templates`,
  ADMIN_GIFTBOX_RULES: `${API_PREFIX.ADMIN}/giftbox/templates/:id/rules`,

  // 礼盒模块 - 公开
  PUBLIC_GIFTBOX_TEMPLATES: `${API_PREFIX.PUBLIC}/giftbox/templates`,
  PUBLIC_GIFTBOX_VALIDATE: `${API_PREFIX.PUBLIC}/giftbox/validate`,

  // 员工模块 - 管理员
  ADMIN_EMPLOYEES: `${API_PREFIX.ADMIN}/employees`,
  ADMIN_EMPLOYEES_IMPORT: `${API_PREFIX.ADMIN}/employees/import`,
  ADMIN_EMPLOYEES_IMPORT_TEMPLATE: `${API_PREFIX.ADMIN}/employees/import/template`,
  ADMIN_EMPLOYEE_QUOTA: `${API_PREFIX.ADMIN}/employees/:id/quota`,
  ADMIN_EMPLOYEES_BATCH_QUOTA: `${API_PREFIX.ADMIN}/employees/batch-quota`,
  ADMIN_EMPLOYEE_ADDRESSES: `${API_PREFIX.ADMIN}/employees/addresses`,

  // 员工模块 - 自助
  EMPLOYEE_SELF_ADDRESSES: `${API_PREFIX.EMPLOYEE}/self/addresses`,
  EMPLOYEE_SELF_GIFTBOX_PREVIEW: `${API_PREFIX.EMPLOYEE}/self/giftbox/preview`,
  EMPLOYEE_SELF_GIFTBOX_ORDER: `${API_PREFIX.EMPLOYEE}/self/giftbox/order`,

  // 订单模块
  ADMIN_ORDERS: `${API_PREFIX.ADMIN}/orders`,
  ADMIN_ORDER_SUBMIT: `${API_PREFIX.ADMIN}/orders/:id/submit`,
  ADMIN_ORDER_BATCHES: `${API_PREFIX.ADMIN}/orders/:id/batches`,
  ADMIN_ORDER_PROGRESS: `${API_PREFIX.ADMIN}/orders/:id/progress`,

  // 审批模块
  ADMIN_APPROVALS_PENDING: `${API_PREFIX.ADMIN}/approvals/pending`,
  ADMIN_APPROVALS_HISTORY: `${API_PREFIX.ADMIN}/approvals/history`,
  ADMIN_APPROVAL_APPROVE: `${API_PREFIX.ADMIN}/approvals/:id/approve`,
  ADMIN_APPROVAL_REJECT: `${API_PREFIX.ADMIN}/approvals/:id/reject`,

  // 合同模块
  ADMIN_CONTRACTS: `${API_PREFIX.ADMIN}/contracts`,

  // 发货模块
  ADMIN_SHIPMENTS: `${API_PREFIX.ADMIN}/shipments`,
  ADMIN_SHIPMENT_BATCHES: `${API_PREFIX.ADMIN}/shipments/:id/batches`,
  ADMIN_SHIPMENT_PROGRESS: `${API_PREFIX.ADMIN}/shipments/:id/progress`,

  // 物流单模块
  ADMIN_SHIPPING_LABELS_GENERATE: `${API_PREFIX.ADMIN}/shipping-labels/generate`,

  // 物流跟踪
  ADMIN_TRACKING: `${API_PREFIX.ADMIN}/tracking/:trackingNo`,

  // 缺货替换
  ADMIN_STOCK_REPLACEMENTS: `${API_PREFIX.ADMIN}/stock-replacements`,
  ADMIN_STOCK_REPLACEMENT_APPROVE: `${API_PREFIX.ADMIN}/stock-replacements/:id/approve`,

  // 供应商模块
  SUPPLIER_ORDERS_PENDING: `${API_PREFIX.SUPPLIER}/orders/pending`,
  SUPPLIER_ORDER_ACCEPT: `${API_PREFIX.SUPPLIER}/orders/:id/accept`,
  SUPPLIER_PRODUCTION: `${API_PREFIX.SUPPLIER}/production`,

  // 财务模块
  ADMIN_FINANCE_INVOICES: `${API_PREFIX.ADMIN}/finance/invoices`,
  ADMIN_FINANCE_RECONCILIATIONS: `${API_PREFIX.ADMIN}/finance/reconciliations`,
  ADMIN_FINANCE_ALLOCATIONS: `${API_PREFIX.ADMIN}/finance/allocations`,
  ADMIN_FINANCE_ALLOCATION_PREVIEW: `${API_PREFIX.ADMIN}/finance/allocations/:id/preview`,

  // 签收模块
  EMPLOYEE_SIGNOFFS_PENDING: `${API_PREFIX.EMPLOYEE}/sign-offs/pending`,
  EMPLOYEE_SIGNOFF: `${API_PREFIX.EMPLOYEE}/sign-offs/:id`,

  // 售后模块
  EMPLOYEE_AFTERSALES: `${API_PREFIX.EMPLOYEE}/after-sales`,
  ADMIN_AFTERSALES: `${API_PREFIX.ADMIN}/after-sales`,
  ADMIN_AFTERSALES_APPROVE: `${API_PREFIX.ADMIN}/after-sales/:id/approve`,
} as const;
