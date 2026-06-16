export const financeConfig = {
  defaultTaxRate: parseFloat(process.env.FINANCE_DEFAULT_TAX_RATE || '0.13'),
  invoiceAutoApprove: process.env.FINANCE_INVOICE_AUTO_APPROVE === 'true',
  costAllocationPrecision: parseInt(process.env.FINANCE_ALLOCATION_PRECISION || '2', 10),
  reconciliationAutoMatch: process.env.FINANCE_RECONCILIATION_AUTO_MATCH !== 'false',
  invoicePrefix: process.env.FINANCE_INVOICE_PREFIX || 'INV',
  reconciliationPrefix: process.env.FINANCE_RECONCILIATION_PREFIX || 'REC',
  allocationPrefix: process.env.FINANCE_ALLOCATION_PREFIX || 'ALC',
};

export enum InvoiceType {
  VAT_SPECIAL = 'VAT_SPECIAL',
  VAT_GENERAL = 'VAT_GENERAL',
  ELECTRONIC = 'ELECTRONIC',
  PAPER = 'PAPER',
}

export enum CostAllocationMethod {
  BY_HEADCOUNT = 'BY_HEADCOUNT',
  BY_RATIO = 'BY_RATIO',
  CUSTOM = 'CUSTOM',
}

export enum Department {
  SALES = 'SALES',
  MARKETING = 'MARKETING',
  OPERATIONS = 'OPERATIONS',
  FINANCE = 'FINANCE',
  HR = 'HR',
  IT = 'IT',
  ADMIN = 'ADMIN',
  RND = 'RND',
}

export const invoiceTypeNames: Record<InvoiceType, string> = {
  [InvoiceType.VAT_SPECIAL]: '增值税专用发票',
  [InvoiceType.VAT_GENERAL]: '增值税普通发票',
  [InvoiceType.ELECTRONIC]: '电子发票',
  [InvoiceType.PAPER]: '纸质发票',
};

export const allocationMethodNames: Record<CostAllocationMethod, string> = {
  [CostAllocationMethod.BY_HEADCOUNT]: '按人头分摊',
  [CostAllocationMethod.BY_RATIO]: '按比例分摊',
  [CostAllocationMethod.CUSTOM]: '自定义分摊',
};

export const departmentNames: Record<Department, string> = {
  [Department.SALES]: '销售部',
  [Department.MARKETING]: '市场部',
  [Department.OPERATIONS]: '运营部',
  [Department.FINANCE]: '财务部',
  [Department.HR]: '人力资源部',
  [Department.IT]: '信息技术部',
  [Department.ADMIN]: '行政部',
  [Department.RND]: '研发部',
};
