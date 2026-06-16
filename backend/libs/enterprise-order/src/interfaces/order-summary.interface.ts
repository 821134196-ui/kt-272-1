import { OrderStatus, ShipmentStatus } from '@giftbox/common';

export interface IBudgetInfo {
  totalBudget: number;
  usedBudget: number;
  remainingBudget: number;
}

export interface IItemsByStatus {
  pending: number;
  shipped: number;
  delivered: number;
}

export interface IOrderSummary {
  orderId: string;
  orderNo: string;
  orderName: string;
  status: OrderStatus;
  totalAmount: number;
  itemCount: number;
  totalBatchCount: number;
  shippedBatchCount: number;
  shipmentStatus: ShipmentStatus;
  budgetInfo: IBudgetInfo;
  itemsByStatus: IItemsByStatus;
  createdAt: Date;
  expectedDeliveryDate?: Date;
  actualDeliveryDate?: Date;
}
