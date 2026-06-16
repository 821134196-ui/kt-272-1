import { AfterSalesType, AfterSalesStatus, SignOffStatus } from '../enums';

export interface IAfterSalesStatistics {
  total: number;
  pending: number;
  processing: number;
  approved: number;
  rejected: number;
  completed: number;
  closed: number;
  totalRefundAmount: number;
}

export interface ICreateAfterSalesItem {
  giftboxItemId: string;
  productName: string;
  sku?: string;
  productImage?: string;
  quantity: number;
  unitPrice: number;
  problemDescription?: string;
  problemPhotos?: string[];
}

export interface ISignOffCreate {
  shipmentId: string;
  trackingNumber: string;
  employeeId: string;
  employeeName: string;
  signOffStatus: SignOffStatus;
  remark?: string;
  damageSeverity?: string;
  damageDescription?: string;
  damagePhotos?: string[];
  rejectReason?: string;
}

export interface IAfterSalesCreate {
  orderId: string;
  orderNo: string;
  shipmentId: string;
  employeeId: string;
  employeeName: string;
  type: AfterSalesType;
  problemDescription: string;
  evidencePhotos?: string[];
  items: ICreateAfterSalesItem[];
  signOffId?: string;
}

export interface IAfterSalesApprove {
  requestId: string;
  approverId: string;
  approverName: string;
  approvalComment?: string;
}

export interface IAfterSalesReject {
  requestId: string;
  approverId: string;
  approverName: string;
  rejectReason: string;
}

export interface IRefundProcess {
  requestId: string;
  refundAmount: number;
  operatorId: string;
  operatorName: string;
}

export interface IRefundComplete {
  requestId: string;
  refundTransactionNo: string;
  operatorId: string;
  operatorName: string;
}

export interface IReissueShipment {
  requestId: string;
  newShipmentId: string;
  newTrackingNumber: string;
  operatorId: string;
  operatorName: string;
}

export interface IReturnShipment {
  requestId: string;
  returnTrackingNumber: string;
  operatorId: string;
  operatorName: string;
}

export interface IReturnReceive {
  requestId: string;
  inspectionRemark?: string;
  operatorId: string;
  operatorName: string;
}

export interface IAfterSalesClose {
  requestId: string;
  closeReason: string;
  operatorId: string;
  operatorName: string;
}

export interface IAfterSalesQuery {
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
