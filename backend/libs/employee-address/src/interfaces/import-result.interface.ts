export interface ImportErrorDetail {
  rowIndex: number;
  employeeNo?: string;
  name?: string;
  phone?: string;
  errors: string[];
}

export interface ImportResult {
  batchNo: string;
  totalCount: number;
  successCount: number;
  failedCount: number;
  skippedCount: number;
  errorDetails: ImportErrorDetail[];
  status: 'pending' | 'processing' | 'completed' | 'failed';
  startedAt?: Date;
  completedAt?: Date;
  duration?: number;
}

export interface ParsedEmployeeRow {
  rowIndex: number;
  employeeNo?: string;
  name?: string;
  phone?: string;
  email?: string;
  department?: string;
  position?: string;
  province?: string;
  city?: string;
  district?: string;
  detailAddress?: string;
  recipientName?: string;
  recipientPhone?: string;
  hireDate?: string;
  personalQuota?: string | number;
  positionQuota?: string | number;
  departmentQuota?: string | number;
  remark?: string;
}

export interface AddressValidationResult {
  isValid: boolean;
  errors: string[];
}

export interface EmployeeValidationResult {
  isValid: boolean;
  isDuplicate: boolean;
  errors: string[];
}

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  existingEmployeeId?: string;
  duplicateField?: string;
}

export interface QuotaCalculationResult {
  effectiveQuota: number;
  level: 'department' | 'position' | 'personal';
  usedQuota: number;
  remainingQuota: number;
}

export interface GiftboxSelection {
  itemId: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface GiftboxOrderPreview {
  employeeId: string;
  employeeName: string;
  selections: GiftboxSelection[];
  totalAmount: number;
  availableQuota: number;
  remainingQuotaAfterOrder: number;
  isWithinQuota: boolean;
  excessAmount?: number;
}
