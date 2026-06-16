export enum ShipmentStatus {
  PENDING = 'PENDING',
  PACKING = 'PACKING',
  SHIPPED = 'SHIPPED',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  RETURNED = 'RETURNED',
}

export enum ShipmentBatchStatus {
  PENDING = 'PENDING',
  PACKING = 'PACKING',
  SHIPPED = 'SHIPPED',
  IN_TRANSIT = 'IN_TRANSIT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
}

export enum TrackingEventType {
  CREATED = 'CREATED',
  PICKED_UP = 'PICKED_UP',
  IN_TRANSIT = 'IN_TRANSIT',
  ARRIVED_AT_DESTINATION = 'ARRIVED_AT_DESTINATION',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
  FAILED_ATTEMPT = 'FAILED_ATTEMPT',
  RETURNED = 'RETURNED',
  EXCEPTION = 'EXCEPTION',
}

export enum StockReplacementStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export enum ShippingLabelFormat {
  PDF = 'PDF',
  EXCEL = 'EXCEL',
  ZPL = 'ZPL',
}

export const shipmentStatusNames: Record<ShipmentStatus, string> = {
  [ShipmentStatus.PENDING]: '待处理',
  [ShipmentStatus.PACKING]: '打包中',
  [ShipmentStatus.SHIPPED]: '已发货',
  [ShipmentStatus.IN_TRANSIT]: '运输中',
  [ShipmentStatus.DELIVERED]: '已送达',
  [ShipmentStatus.FAILED]: '发货失败',
  [ShipmentStatus.RETURNED]: '已退回',
};
