export enum SignOffStatus {
  NORMAL = 'NORMAL',
  DAMAGED = 'DAMAGED',
  REJECTED = 'REJECTED',
}

export enum AfterSalesType {
  REISSUE_DAMAGED = 'REISSUE_DAMAGED',
  REISSUE_WRONG = 'REISSUE_WRONG',
  EXCHANGE = 'EXCHANGE',
  RETURN_REFUND = 'RETURN_REFUND',
}

export enum AfterSalesStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  REFUNDING = 'REFUNDING',
  EXCHANGING = 'EXCHANGING',
  REFUNDED = 'REFUNDED',
  EXCHANGED = 'EXCHANGED',
  CLOSED = 'CLOSED',
}

export enum DamageSeverity {
  MINOR = 'MINOR',
  MODERATE = 'MODERATE',
  SEVERE = 'SEVERE',
}

export enum ReturnStatus {
  NOT_STARTED = 'NOT_STARTED',
  PENDING_PICKUP = 'PENDING_PICKUP',
  IN_TRANSIT = 'IN_TRANSIT',
  RECEIVED = 'RECEIVED',
  INSPECTED = 'INSPECTED',
}

export const signOffStatusNames: Record<SignOffStatus, string> = {
  [SignOffStatus.NORMAL]: '正常签收',
  [SignOffStatus.DAMAGED]: '破损签收',
  [SignOffStatus.REJECTED]: '拒收',
};

export const afterSalesTypeNames: Record<AfterSalesType, string> = {
  [AfterSalesType.REISSUE_DAMAGED]: '补发（破损）',
  [AfterSalesType.REISSUE_WRONG]: '补发（错发）',
  [AfterSalesType.EXCHANGE]: '换货',
  [AfterSalesType.RETURN_REFUND]: '退货退款',
};

export const afterSalesStatusNames: Record<AfterSalesStatus, string> = {
  [AfterSalesStatus.PENDING]: '待审批',
  [AfterSalesStatus.PROCESSING]: '处理中',
  [AfterSalesStatus.APPROVED]: '已批准',
  [AfterSalesStatus.REJECTED]: '已拒绝',
  [AfterSalesStatus.REFUNDING]: '退款中',
  [AfterSalesStatus.EXCHANGING]: '换货中',
  [AfterSalesStatus.REFUNDED]: '已退款',
  [AfterSalesStatus.EXCHANGED]: '已换货',
  [AfterSalesStatus.CLOSED]: '已关闭',
};

export const damageSeverityNames: Record<DamageSeverity, string> = {
  [DamageSeverity.MINOR]: '轻微',
  [DamageSeverity.MODERATE]: '中等',
  [DamageSeverity.SEVERE]: '严重',
};

export const returnStatusNames: Record<ReturnStatus, string> = {
  [ReturnStatus.NOT_STARTED]: '未开始',
  [ReturnStatus.PENDING_PICKUP]: '待上门取件',
  [ReturnStatus.IN_TRANSIT]: '运输中',
  [ReturnStatus.RECEIVED]: '已签收',
  [ReturnStatus.INSPECTED]: '已验货',
};
