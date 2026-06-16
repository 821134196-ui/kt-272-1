export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
  code: number;
  timestamp: string;
}

export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginationResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ListParams extends PaginationParams {
  keyword?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  department?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
  captcha?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  permissions: string[];
  user: {
    id: string;
    username: string;
    name: string;
    email?: string;
    role: 'admin' | 'manager' | 'finance' | 'operator';
    avatar?: string;
    permissions: string[];
    createdAt?: string;
    updatedAt?: string;
  };
}

export interface CreateGiftboxTemplateRequest {
  name: string;
  description: string;
  price: number;
  cost: number;
  coverImage: string;
  images: string[];
  itemIds: string[];
  rules: Omit<import('./index').CombinationRule, 'id' | 'templateId'>[];
}

export interface UpdateGiftboxTemplateRequest extends Partial<CreateGiftboxTemplateRequest> {
  status?: import('./index').GiftboxStatus;
}

export interface ImportEmployeesRequest {
  file: File;
  overwrite?: boolean;
}

export interface UpdateQuotaRequest {
  employeeId: string;
  quota: number;
  reason: string;
}

export interface BatchUpdateQuotaRequest {
  department?: string;
  quota: number;
  reason: string;
  employeeIds?: string[];
}

export interface CreateOrderRequest {
  employeeId: string;
  templateId: string;
  itemIds: string[];
  addressId: string;
  remark?: string;
}

export interface ApprovalRequest {
  orderId: string;
  comment: string;
  status?: 'approved' | 'rejected';
}

export interface CreateShipmentRequest {
  batchId: string;
  carrier: string;
  trackingNo: string;
  itemIds: string[];
}

export interface CreateInvoiceRequest {
  orderId: string;
  type: 'vat' | 'normal';
  title: string;
  taxpayerId: string;
  amount: number;
}

export interface ProcessAfterSalesRequest {
  id: string;
  status: 'approved' | 'rejected' | 'processing' | 'refunded' | 'reissued' | 'closed';
  comment: string;
  refundAmount?: number;
  reissueShipmentId?: string;
}
