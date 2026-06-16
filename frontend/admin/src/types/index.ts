export enum OrderStatus {
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  PROCESSING = 'processing',
  SHIPPED = 'shipped',
  PARTIALLY_SHIPPED = 'partially_shipped',
  DELIVERED = 'delivered',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed'
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum ShipmentStatus {
  PENDING = 'pending',
  SHIPPED = 'shipped',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  RETURNED = 'returned'
}

export enum AfterSalesStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  REFUNDED = 'refunded',
  REISSUED = 'reissued',
  CLOSED = 'closed',
  REJECTED = 'rejected'
}

export enum InvoiceStatus {
  PENDING = 'pending',
  ISSUED = 'issued',
  PAID = 'paid'
}

export enum GiftboxStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  INACTIVE = 'inactive'
}

export interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: 'admin' | 'manager' | 'finance' | 'operator';
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GiftboxTemplate {
  id: string;
  name: string;
  description: string;
  price: number;
  cost: number;
  status: GiftboxStatus;
  coverImage: string;
  images: string[];
  items: GiftboxItem[];
  rules: CombinationRule[];
  createdAt: string;
  updatedAt: string;
}

export interface GiftboxItem {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  stock: number;
  image: string;
  description: string;
  specification: string;
}

export interface CombinationRule {
  id: string;
  templateId: string;
  category: string;
  minCount: number;
  maxCount: number;
  required: boolean;
}

export interface Employee {
  id: string;
  employeeNo: string;
  name: string;
  phone: string;
  email: string;
  department: string;
  position: string;
  quota: number;
  usedQuota: number;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface EmployeeAddress {
  id: string;
  employeeId: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  address: string;
  isDefault: boolean;
}

export interface EmployeeQuota {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  totalQuota: number;
  usedQuota: number;
  remainingQuota: number;
  period: string;
  year: number;
}

export interface ImportEmployeeResult {
  success: number;
  failed: number;
  errors: { row: number; message: string }[];
  data: Partial<Employee>[];
}

export interface Order {
  id: string;
  orderNo: string;
  employeeId: string;
  employeeName: string;
  department: string;
  templateId: string;
  templateName: string;
  totalAmount: number;
  costAmount: number;
  status: OrderStatus;
  items: OrderItem[];
  address: EmployeeAddress;
  batches: OrderBatch[];
  approvals: ApprovalRecord[];
  contract?: Contract;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  itemId: string;
  itemName: string;
  sku: string;
  quantity: number;
  price: number;
  cost: number;
}

export interface OrderBatch {
  id: string;
  orderId: string;
  batchNo: string;
  totalItems: number;
  shippedItems: number;
  status: ShipmentStatus;
  estimatedShipDate: string;
  actualShipDate?: string;
  items: OrderItem[];
}

export interface ApprovalRecord {
  id: string;
  orderId: string;
  approverId: string;
  approverName: string;
  status: ApprovalStatus;
  comment: string;
  createdAt: string;
}

export interface Contract {
  id: string;
  orderId: string;
  contractNo: string;
  quotationAmount: number;
  actualAmount: number;
  discountRate: number;
  terms: string;
  signedAt?: string;
}

export interface Shipment {
  id: string;
  batchId: string;
  orderId: string;
  shipmentNo: string;
  carrier: string;
  trackingNo: string;
  status: ShipmentStatus;
  items: OrderItem[];
  estimatedDeliveryDate?: string;
  actualDeliveryDate?: string;
  shippingLabel?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingRecord {
  id: string;
  shipmentId: string;
  status: string;
  location: string;
  description: string;
  timestamp: string;
}

export interface Invoice {
  id: string;
  invoiceNo: string;
  orderId: string;
  amount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  status: InvoiceStatus;
  type: 'vat' | 'normal';
  title: string;
  taxpayerId: string;
  issuedAt?: string;
  paidAt?: string;
}

export interface Reconciliation {
  id: string;
  period: string;
  year: number;
  month: number;
  totalOrders: number;
  totalAmount: number;
  totalCost: number;
  totalProfit: number;
  invoicesIssued: number;
  invoicesPaid: number;
  status: 'pending' | 'completed';
}

export interface CostAllocation {
  id: string;
  departmentId: string;
  departmentName: string;
  department: string;
  year: number;
  month: number;
  orderCount: number;
  giftboxCount: number;
  amount: number;
  cost: number;
  itemCost: number;
  shippingCost: number;
  totalAmount: number;
  proportion: number;
}

export interface AfterSales {
  id: string;
  afterSalesNo: string;
  orderId: string;
  orderNo: string;
  employeeId: string;
  employeeName: string;
  type: 'refund' | 'reissue' | 'return' | 'exchange';
  reason: string;
  description: string;
  status: AfterSalesStatus;
  items: AfterSalesItem[];
  refundAmount?: number;
  approval?: ApprovalRecord;
  signOff?: SignOffRecord;
  createdAt: string;
  updatedAt: string;
}

export interface AfterSalesItem {
  id: string;
  afterSalesId: string;
  orderItemId: string;
  itemName: string;
  sku: string;
  quantity: number;
  price: number;
}

export interface SignOffRecord {
  id: string;
  afterSalesId: string;
  orderId: string;
  employeeId: string;
  employeeName: string;
  signedAt: string;
  signature: string;
  remark: string;
}

export interface DashboardStats {
  totalOrders: number;
  totalOrdersGrowth: number;
  pendingApprovals: number;
  pendingApprovalsGrowth: number;
  totalShipments: number;
  totalShipmentsGrowth: number;
  totalAfterSales: number;
  totalAfterSalesGrowth: number;
  budgetUsed: number;
  budgetTotal: number;
  budgetUsedRate: number;
}

export interface ChartData {
  xAxis: string[];
  series: { name: string; data: number[] }[];
}
