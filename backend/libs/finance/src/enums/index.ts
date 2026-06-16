export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  ISSUING = 'ISSUING',
  ISSUED = 'ISSUED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
}

export enum ReconciliationStatus {
  PENDING = 'PENDING',
  MATCHING = 'MATCHING',
  MATCHED = 'MATCHED',
  DISPUTED = 'DISPUTED',
  RESOLVED = 'RESOLVED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum CostAllocationStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  EXECUTED = 'EXECUTED',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  BANK_TRANSFER = 'BANK_TRANSFER',
  ALIPAY = 'ALIPAY',
  WECHAT = 'WECHAT',
  CASH = 'CASH',
  CREDIT_CARD = 'CREDIT_CARD',
  OTHER = 'OTHER',
}

export const invoiceStatusNames: Record<InvoiceStatus, string> = {
  [InvoiceStatus.DRAFT]: '草稿',
  [InvoiceStatus.PENDING_APPROVAL]: '待审批',
  [InvoiceStatus.APPROVED]: '已批准',
  [InvoiceStatus.REJECTED]: '已拒绝',
  [InvoiceStatus.ISSUING]: '开具中',
  [InvoiceStatus.ISSUED]: '已开具',
  [InvoiceStatus.PAID]: '已付款',
  [InvoiceStatus.CANCELLED]: '已取消',
};

export const reconciliationStatusNames: Record<ReconciliationStatus, string> = {
  [ReconciliationStatus.PENDING]: '待对账',
  [ReconciliationStatus.MATCHING]: '匹配中',
  [ReconciliationStatus.MATCHED]: '已匹配',
  [ReconciliationStatus.DISPUTED]: '有争议',
  [ReconciliationStatus.RESOLVED]: '已解决',
  [ReconciliationStatus.COMPLETED]: '已完成',
  [ReconciliationStatus.CANCELLED]: '已取消',
};

export const costAllocationStatusNames: Record<CostAllocationStatus, string> = {
  [CostAllocationStatus.DRAFT]: '草稿',
  [CostAllocationStatus.PENDING_APPROVAL]: '待审批',
  [CostAllocationStatus.APPROVED]: '已批准',
  [CostAllocationStatus.REJECTED]: '已拒绝',
  [CostAllocationStatus.EXECUTED]: '已执行',
  [CostAllocationStatus.CANCELLED]: '已取消',
};

export const paymentMethodNames: Record<PaymentMethod, string> = {
  [PaymentMethod.BANK_TRANSFER]: '银行转账',
  [PaymentMethod.ALIPAY]: '支付宝',
  [PaymentMethod.WECHAT]: '微信支付',
  [PaymentMethod.CASH]: '现金',
  [PaymentMethod.CREDIT_CARD]: '信用卡',
  [PaymentMethod.OTHER]: '其他',
};
