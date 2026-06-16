import { OrderStatus, ApprovalStatus, ShipmentStatus, AfterSalesStatus, InvoiceStatus, GiftboxStatus } from '@/types';

export interface StatusConfig {
  text: string;
  color: string;
  bgColor: string;
}

export const orderStatusMap: Record<OrderStatus, StatusConfig> = {
  [OrderStatus.PENDING_APPROVAL]: {
    text: '待审批',
    color: '#fa8c16',
    bgColor: '#fff7e6'
  },
  [OrderStatus.APPROVED]: {
    text: '已通过',
    color: '#52c41a',
    bgColor: '#f6ffed'
  },
  [OrderStatus.REJECTED]: {
    text: '已拒绝',
    color: '#f5222d',
    bgColor: '#fff1f0'
  },
  [OrderStatus.PROCESSING]: {
    text: '处理中',
    color: '#1890ff',
    bgColor: '#e6f7ff'
  },
  [OrderStatus.PARTIALLY_SHIPPED]: {
    text: '部分发货',
    color: '#13c2c2',
    bgColor: '#e6fffb'
  },
  [OrderStatus.SHIPPED]: {
    text: '已发货',
    color: '#722ed1',
    bgColor: '#f9f0ff'
  },
  [OrderStatus.DELIVERED]: {
    text: '已送达',
    color: '#52c41a',
    bgColor: '#f6ffed'
  },
  [OrderStatus.CANCELLED]: {
    text: '已取消',
    color: '#8c8c8c',
    bgColor: '#fafafa'
  },
  [OrderStatus.COMPLETED]: {
    text: '已完成',
    color: '#52c41a',
    bgColor: '#f6ffed'
  }
};

export const approvalStatusMap: Record<ApprovalStatus, StatusConfig> = {
  [ApprovalStatus.PENDING]: {
    text: '待审批',
    color: '#fa8c16',
    bgColor: '#fff7e6'
  },
  [ApprovalStatus.APPROVED]: {
    text: '已通过',
    color: '#52c41a',
    bgColor: '#f6ffed'
  },
  [ApprovalStatus.REJECTED]: {
    text: '已拒绝',
    color: '#f5222d',
    bgColor: '#fff1f0'
  }
};

export const shipmentStatusMap: Record<ShipmentStatus, StatusConfig> = {
  [ShipmentStatus.PENDING]: {
    text: '待发货',
    color: '#fa8c16',
    bgColor: '#fff7e6'
  },
  [ShipmentStatus.SHIPPED]: {
    text: '已发货',
    color: '#1890ff',
    bgColor: '#e6f7ff'
  },
  [ShipmentStatus.IN_TRANSIT]: {
    text: '运输中',
    color: '#722ed1',
    bgColor: '#f9f0ff'
  },
  [ShipmentStatus.DELIVERED]: {
    text: '已送达',
    color: '#52c41a',
    bgColor: '#f6ffed'
  },
  [ShipmentStatus.RETURNED]: {
    text: '已退回',
    color: '#f5222d',
    bgColor: '#fff1f0'
  }
};

export const afterSalesStatusMap: Record<AfterSalesStatus, StatusConfig> = {
  [AfterSalesStatus.PENDING]: {
    text: '待处理',
    color: '#fa8c16',
    bgColor: '#fff7e6'
  },
  [AfterSalesStatus.PROCESSING]: {
    text: '处理中',
    color: '#1890ff',
    bgColor: '#e6f7ff'
  },
  [AfterSalesStatus.REFUNDED]: {
    text: '已退款',
    color: '#52c41a',
    bgColor: '#f6ffed'
  },
  [AfterSalesStatus.REISSUED]: {
    text: '已补发',
    color: '#13c2c2',
    bgColor: '#e6fffb'
  },
  [AfterSalesStatus.CLOSED]: {
    text: '已关闭',
    color: '#8c8c8c',
    bgColor: '#fafafa'
  },
  [AfterSalesStatus.REJECTED]: {
    text: '已拒绝',
    color: '#f5222d',
    bgColor: '#fff1f0'
  }
};

export const invoiceStatusMap: Record<InvoiceStatus, StatusConfig> = {
  [InvoiceStatus.PENDING]: {
    text: '待开票',
    color: '#fa8c16',
    bgColor: '#fff7e6'
  },
  [InvoiceStatus.ISSUED]: {
    text: '已开票',
    color: '#1890ff',
    bgColor: '#e6f7ff'
  },
  [InvoiceStatus.PAID]: {
    text: '已付款',
    color: '#52c41a',
    bgColor: '#f6ffed'
  }
};

export const giftboxStatusMap: Record<GiftboxStatus, StatusConfig> = {
  [GiftboxStatus.DRAFT]: {
    text: '草稿',
    color: '#8c8c8c',
    bgColor: '#fafafa'
  },
  [GiftboxStatus.ACTIVE]: {
    text: '启用中',
    color: '#52c41a',
    bgColor: '#f6ffed'
  },
  [GiftboxStatus.INACTIVE]: {
    text: '已停用',
    color: '#f5222d',
    bgColor: '#fff1f0'
  }
};

export const afterSalesTypeMap: Record<string, StatusConfig> = {
  refund: {
    text: '退款',
    color: '#f5222d',
    bgColor: '#fff1f0'
  },
  reissue: {
    text: '补发',
    color: '#1890ff',
    bgColor: '#e6f7ff'
  },
  return: {
    text: '退货',
    color: '#fa8c16',
    bgColor: '#fff7e6'
  },
  exchange: {
    text: '换货',
    color: '#722ed1',
    bgColor: '#f9f0ff'
  }
};

export function getOrderStatusText(status: OrderStatus): string {
  return orderStatusMap[status]?.text || status;
}

export function getApprovalStatusText(status: ApprovalStatus): string {
  return approvalStatusMap[status]?.text || status;
}

export function getShipmentStatusText(status: ShipmentStatus): string {
  return shipmentStatusMap[status]?.text || status;
}

export function getAfterSalesStatusText(status: AfterSalesStatus): string {
  return afterSalesStatusMap[status]?.text || status;
}
