export interface User {
  id: string
  employeeNo: string
  name: string
  department: string
  phone: string
  email: string
  avatar?: string
}

export interface EmployeeQuota {
  totalQuota: number
  usedQuota: number
  remainingQuota: number
  period: string
}

export interface LoginResponse {
  token: string
  user: User
  quota: EmployeeQuota
}

export interface GiftboxItem {
  id: string
  name: string
  description: string
  price: number
  imageUrl: string
  category: string
  stock: number
}

export interface GiftboxGroup {
  id: string
  name: string
  type: 'required' | 'optional' | 'mutuallyExclusive'
  minSelect: number
  maxSelect: number
  items: GiftboxItem[]
}

export interface GiftboxTemplate {
  id: string
  name: string
  description: string
  coverImage: string
  basePrice: number
  maxPrice: number
  groups: GiftboxGroup[]
  status: 'active' | 'inactive'
}

export interface GiftboxCustomization {
  templateId: string
  selectedItems: Record<string, string[]>
  totalPrice: number
}

export interface Address {
  id: string
  recipientName: string
  phone: string
  province: string
  city: string
  district: string
  detail: string
  isDefault: boolean
  fullAddress?: string
}

export interface OrderItem {
  itemId: string
  itemName: string
  quantity: number
  price: number
  imageUrl: string
}

export interface Order {
  id: string
  orderNo: string
  giftboxName: string
  items: OrderItem[]
  totalPrice: number
  address: Address
  status: 'pending' | 'approved' | 'shipped' | 'delivered' | 'cancelled' | 'signed'
  createdAt: string
  shippedAt?: string
  deliveredAt?: string
  trackingNo?: string
  courier?: string
}

export interface CreateOrderRequest {
  templateId: string
  selectedItems: Record<string, string[]>
  addressId: string
  message?: string
}

export interface SignOffRecord {
  id: string
  orderId: string
  orderNo: string
  giftboxName: string
  courier: string
  trackingNo: string
  status: 'pending' | 'signed' | 'damaged' | 'rejected'
  estimatedDelivery: string
  recipientName: string
  recipientPhone: string
  address: string
}

export interface SignOffRequest {
  orderId: string
  type: 'normal' | 'damaged' | 'rejected'
  damagePhotos?: string[]
  damageDescription?: string
  rejectReason?: string
}

export interface AfterSalesItem {
  orderItemId: string
  itemName: string
  quantity: number
  price: number
  imageUrl: string
}

export interface AfterSalesRecord {
  id: string
  afterSalesNo: string
  orderId: string
  orderNo: string
  type: 'reissue' | 'exchange' | 'return'
  status: 'pending' | 'processing' | 'approved' | 'rejected' | 'completed'
  reason: string
  description: string
  photos: string[]
  items: AfterSalesItem[]
  refundAmount?: number
  createdAt: string
  processedAt?: string
  processNote?: string
}

export interface AfterSalesApplyRequest {
  orderId: string
  type: 'reissue' | 'exchange' | 'return'
  itemIds: string[]
  reason: string
  description: string
  photos: string[]
}

export interface CombinationRuleValidation {
  isValid: boolean
  errors: string[]
  warnings: string[]
}
