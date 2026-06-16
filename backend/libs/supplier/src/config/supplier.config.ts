export const supplierConfig = {
  defaultProductionCycle: parseInt(process.env.SUPPLIER_DEFAULT_PRODUCTION_CYCLE || '7', 10),
  defaultDeliveryCycle: parseInt(process.env.SUPPLIER_DEFAULT_DELIVERY_CYCLE || '3', 10),
  minOrderQuantity: parseInt(process.env.SUPPLIER_MIN_ORDER_QUANTITY || '10', 10),
  autoApproveOrder: process.env.SUPPLIER_AUTO_APPROVE_ORDER === 'true',
  notificationEnabled: process.env.SUPPLIER_NOTIFICATION_ENABLED !== 'false',
};

export enum SupplierLevel {
  NORMAL = 'NORMAL',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
}

export const supplierLevelNames: Record<SupplierLevel, string> = {
  [SupplierLevel.NORMAL]: '普通供应商',
  [SupplierLevel.SILVER]: '银牌供应商',
  [SupplierLevel.GOLD]: '金牌供应商',
  [SupplierLevel.PLATINUM]: '铂金供应商',
};
