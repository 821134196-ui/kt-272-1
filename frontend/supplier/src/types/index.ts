export interface User {
  id: string
  username: string
  email: string
  role: string
  supplierId: string
}

export interface Supplier {
  id: string
  name: string
  contactName: string
  contactPhone: string
  email: string
  address: string
  businessLicense: string
  status: 'active' | 'inactive' | 'pending'
  createdAt: string
  updatedAt: string
}

export interface LoginRequest {
  username: string
  password: string
}

export interface LoginResponse {
  token: string
  user: User
  supplier: Supplier
}

export interface Order {
  id: string
  orderNo: string
  customerName: string
  totalAmount: number
  status: OrderStatus
  priority: 'low' | 'medium' | 'high' | 'urgent'
  createdAt: string
  deliveryDate: string
  items: OrderItem[]
  productionProgress: number
  shippedQuantity: number
  totalQuantity: number
  batches?: ShipmentBatch[]
}

export type OrderStatus = 
  | 'pending_accept'
  | 'accepted'
  | 'stocking'
  | 'ready_to_ship'
  | 'partial_shipped'
  | 'shipped'
  | 'completed'
  | 'cancelled'

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productCode: string
  specification: string
  unit: string
  quantity: number
  unitPrice: number
  stockQuantity: number
  safetyStock: number
}

export interface ProductionPlan {
  id: string
  orderId: string
  orderNo: string
  productName: string
  plannedQuantity: number
  producedQuantity: number
  startDate: string
  estimatedDate: string
  status: 'planning' | 'in_progress' | 'completed' | 'delayed'
  progress: number
}

export interface ShipmentBatch {
  id: string
  batchNo: string
  orderId: string
  orderNo: string
  items: BatchItem[]
  totalQuantity: number
  shippedQuantity: number
  status: 'draft' | 'pending' | 'shipping' | 'shipped' | 'cancelled'
  createdAt: string
  shippedAt?: string
  trackingNo?: string
  logisticsCompany?: string
}

export interface BatchItem {
  id: string
  productId: string
  productName: string
  productCode: string
  specification: string
  quantity: number
  unit: string
}

export interface ShippingLabel {
  id: string
  batchId: string
  orderNo: string
  trackingNo: string
  logisticsCompany: string
  sender: ShippingParty
  receiver: ShippingParty
  items: BatchItem[]
  totalWeight: number
  totalPackages: number
  createdAt: string
}

export interface ShippingParty {
  name: string
  phone: string
  address: string
}

export interface Stock {
  id: string
  productId: string
  productName: string
  productCode: string
  specification: string
  unit: string
  quantity: number
  availableQuantity: number
  reservedQuantity: number
  safetyStock: number
  unitPrice: number
  location: string
  lastUpdated: string
  isWarning: boolean
}

export interface StockWarning {
  id: string
  stockId: string
  productId: string
  productName: string
  productCode: string
  currentQuantity: number
  safetyStock: number
  deficit: number
  warningLevel: 'low' | 'medium' | 'high'
  affectedOrders: string[]
}

export interface ReplacementProduct {
  id: string
  productId: string
  productName: string
  productCode: string
  specification: string
  stockQuantity: number
  compatibility: 'perfect' | 'good' | 'partial'
  priceDifference: number
}

export interface ReplacementRequest {
  id: string
  orderId: string
  orderNo: string
  originalProductId: string
  originalProductName: string
  replacementProductId: string
  replacementProductName: string
  quantity: number
  reason: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  approvedAt?: string
  approver?: string
}

export interface TrackingInfo {
  id: string
  orderId: string
  orderNo: string
  batchId: string
  trackingNo: string
  logisticsCompany: string
  status: 'pending' | 'picked' | 'in_transit' | 'out_for_delivery' | 'delivered' | 'exception'
  estimatedDelivery: string
  actualDelivery?: string
  trails: TrackingTrail[]
}

export interface TrackingTrail {
  id: string
  time: string
  status: string
  location: string
  description: string
  operator?: string
}

export interface DashboardStats {
  totalOrders: number
  pendingAccept: number
  stocking: number
  readyToShip: number
  shipped: number
  completed: number
  totalShipment: number
  stockWarnings: number
  monthlyData: {
    month: string
    orders: number
    shipments: number
  }[]
  orderStatusDistribution: {
    status: string
    count: number
  }[]
}

export interface PaginationParams {
  page: number
  pageSize: number
}

export interface PaginationResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
}
