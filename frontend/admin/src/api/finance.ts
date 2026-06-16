import { get, post, put } from '@/utils/request';
import { Invoice, Reconciliation, CostAllocation } from '@/types';
import { ListParams, PaginationResponse, CreateInvoiceRequest } from '@/types/api';

export const getInvoicesApi = (params: ListParams) =>
  get<PaginationResponse<Invoice>>('/finance/invoices', params);

export const getInvoiceApi = (id: string) =>
  get<Invoice>(`/finance/invoices/${id}`);

export const getOrderInvoiceApi = (orderId: string) =>
  get<Invoice>(`/orders/${orderId}/invoice`);

export const createInvoiceApi = (data: CreateInvoiceRequest) =>
  post<Invoice>('/finance/invoices', data);

export const updateInvoiceApi = (
  id: string,
  data: Partial<Omit<Invoice, 'id'>>
) => put<Invoice>(`/finance/invoices/${id}`, data);

export const markInvoicePaidApi = (id: string, paidAt: string) =>
  post<Invoice>(`/finance/invoices/${id}/mark-paid`, { paidAt });

export const getReconciliationsApi = (params: ListParams) =>
  get<PaginationResponse<Reconciliation>>('/finance/reconciliations', params);

export const getReconciliationApi = (id: string) =>
  get<Reconciliation>(`/finance/reconciliations/${id}`);

export const generateReconciliationApi = (year: number, month: number) =>
  post<Reconciliation>('/finance/reconciliations/generate', { year, month });

export const confirmReconciliationApi = (id: string) =>
  post<Reconciliation>(`/finance/reconciliations/${id}/confirm`);

export const exportReconciliationApi = (id: string) =>
  import('@/utils/request').then(({ download }) =>
    download(`/finance/reconciliations/${id}/export`, undefined, `reconciliation-${id}.xlsx`)
  );

export const getCostAllocationsApi = (year: number, month: number) =>
  get<CostAllocation[]>(`/finance/cost-allocations`, { year, month });

export const getCostAllocationApi = (id: string) =>
  get<CostAllocation>(`/finance/cost-allocations/${id}`);

export const generateCostAllocationsApi = (year: number, month: number) =>
  post<CostAllocation[]>(`/finance/cost-allocations/generate`, { year, month });

export const exportCostAllocationsApi = (year: number, month: number) =>
  import('@/utils/request').then(({ download }) =>
    download(
      `/finance/cost-allocations/export`,
      { year, month },
      `cost-allocations-${year}-${month}.xlsx`
    )
  );

export const getFinanceDashboardApi = (year: number, month: number) =>
  get<{
    totalRevenue: number;
    totalCost: number;
    totalProfit: number;
    totalOrders: number;
    invoiceIssued: number;
    invoicePaid: number;
    monthTrend: {
      months: string[];
      revenue: number[];
      cost: number[];
      profit: number[];
    };
  }>('/finance/dashboard', { year, month });

export const downloadInvoiceApi = (id: string) =>
  import('@/utils/request').then(({ download }) =>
    download(`/finance/invoices/${id}/download`, undefined, `invoice-${id}.pdf`)
  );
