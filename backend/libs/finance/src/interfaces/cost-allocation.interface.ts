import { Department, CostAllocationMethod } from '../config/finance.config';

export interface ICostAllocationResult {
  allocationId: string;
  allocationNo: string;
  allocationName: string;
  allocationMethod: CostAllocationMethod;
  totalAmount: number;
  totalHeadcount?: number;
  departmentAllocations: Array<{
    department: Department;
    departmentName: string;
    headcount?: number;
    ratio?: number;
    customRatio?: number;
    allocatedAmount: number;
    allocatedPercent: number;
    remark?: string;
  }>;
  isValid: boolean;
}

export interface IDepartmentCostSummary {
  department: Department;
  departmentName: string;
  totalAllocatedAmount: number;
  allocationCount: number;
  period?: string;
}

export interface IAllocationValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}
