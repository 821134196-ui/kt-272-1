import { get, post, put, del, upload, download } from '@/utils/request';
import { Employee, EmployeeAddress, EmployeeQuota, ImportEmployeeResult } from '@/types';
import { ListParams, PaginationResponse, UpdateQuotaRequest, BatchUpdateQuotaRequest } from '@/types/api';

export const getEmployeesApi = (params: ListParams) =>
  get<PaginationResponse<Employee>>('/employees', params);

export const getEmployeeApi = (id: string) =>
  get<Employee>(`/employees/${id}`);

export const createEmployeeApi = (data: Partial<Employee>) =>
  post<Employee>('/employees', data);

export const updateEmployeeApi = (id: string, data: Partial<Employee>) =>
  put<Employee>(`/employees/${id}`, data);

export const deleteEmployeeApi = (id: string) =>
  del<void>(`/employees/${id}`);

export const importEmployeesApi = (file: File, overwrite: boolean = false) =>
  upload<ImportEmployeeResult>('/employees/import', file, {
    params: { overwrite }
  });

export const getImportTemplateApi = () =>
  download('/employees/import-template', undefined, 'employee-import-template.xlsx');

export const previewImportApi = (file: File) =>
  upload<ImportEmployeeResult>('/employees/preview-import', file);

export const getEmployeeAddressesApi = (employeeId: string) =>
  get<EmployeeAddress[]>(`/employees/${employeeId}/addresses`);

export const getEmployeeAddressApi = (employeeId: string, addressId: string) =>
  get<EmployeeAddress>(`/employees/${employeeId}/addresses/${addressId}`);

export const createEmployeeAddressApi = (
  employeeId: string,
  data: Omit<EmployeeAddress, 'id' | 'employeeId'>
) => post<EmployeeAddress>(`/employees/${employeeId}/addresses`, data);

export const updateEmployeeAddressApi = (
  employeeId: string,
  addressId: string,
  data: Partial<Omit<EmployeeAddress, 'id' | 'employeeId'>>
) =>
  put<EmployeeAddress>(`/employees/${employeeId}/addresses/${addressId}`, data);

export const deleteEmployeeAddressApi = (employeeId: string, addressId: string) =>
  del<void>(`/employees/${employeeId}/addresses/${addressId}`);

export const setDefaultAddressApi = (employeeId: string, addressId: string) =>
  post<EmployeeAddress>(`/employees/${employeeId}/addresses/${addressId}/default`);

export const getEmployeeQuotasApi = (params: ListParams) =>
  get<PaginationResponse<EmployeeQuota>>('/employees/quotas', params);

export const getEmployeeQuotaApi = (employeeId: string) =>
  get<EmployeeQuota>(`/employees/${employeeId}/quota`);

export const updateEmployeeQuotaApi = (data: UpdateQuotaRequest) =>
  post<EmployeeQuota>('/employees/quotas/update', data);

export const batchUpdateQuotaApi = (data: BatchUpdateQuotaRequest) =>
  post<{ updated: number }>('/employees/quotas/batch-update', data);

export const getDepartmentsApi = () =>
  get<string[]>('/employees/departments');

export const exportEmployeesApi = (params?: ListParams) =>
  download('/employees/export', params, 'employees.xlsx');
