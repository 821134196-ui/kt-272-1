import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { CostAllocationStatus } from '../enums';
import { CostAllocationMethod, Department } from '../config/finance.config';
import { Invoice } from './invoice.entity';

@Entity('cost_allocation')
export class CostAllocation extends BaseEntityWithTenant {
  @ApiProperty({ description: '分摊编号' })
  @Column({ type: 'varchar', length: 50, name: 'allocation_no', unique: true })
  @Index()
  allocationNo: string;

  @ApiProperty({ description: '分摊状态' })
  @Column({ type: 'varchar', length: 20, default: CostAllocationStatus.DRAFT })
  @Index()
  status: CostAllocationStatus;

  @ApiProperty({ description: '关联发票ID' })
  @Column({ type: 'uuid', name: 'invoice_id', nullable: true })
  @Index()
  invoiceId?: string;

  @ApiProperty({ description: '关联发票' })
  @ManyToOne(() => Invoice, (invoice) => invoice.costAllocations)
  @JoinColumn({ name: 'invoice_id' })
  invoice?: Invoice;

  @ApiProperty({ description: '分摊名称' })
  @Column({ type: 'varchar', length: 200, name: 'allocation_name' })
  allocationName: string;

  @ApiProperty({ description: '分摊方式' })
  @Column({ type: 'varchar', length: 20, name: 'allocation_method' })
  allocationMethod: CostAllocationMethod;

  @ApiProperty({ description: '分摊总金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_amount' })
  totalAmount: number;

  @ApiProperty({ description: '分摊周期' })
  @Column({ type: 'varchar', length: 20, name: 'allocation_period', nullable: true })
  allocationPeriod?: string;

  @ApiProperty({ description: '分摊说明' })
  @Column({ type: 'text', name: 'allocation_description', nullable: true })
  allocationDescription?: string;

  @ApiProperty({ description: '部门分摊明细' })
  @Column({ type: 'jsonb', name: 'department_allocations' })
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

  @ApiProperty({ description: '人头总数（按人头分摊时）' })
  @Column({ type: 'int', name: 'total_headcount', nullable: true })
  totalHeadcount?: number;

  @ApiProperty({ description: '审批人ID' })
  @Column({ type: 'uuid', name: 'approver_id', nullable: true })
  approverId?: string;

  @ApiProperty({ description: '审批意见' })
  @Column({ type: 'text', name: 'approval_remark', nullable: true })
  approvalRemark?: string;

  @ApiProperty({ description: '审批日期' })
  @Column({ type: 'timestamp', name: 'approval_date', nullable: true })
  approvalDate?: Date;

  @ApiProperty({ description: '执行日期' })
  @Column({ type: 'timestamp', name: 'executed_date', nullable: true })
  executedDate?: Date;

  @ApiProperty({ description: '执行人ID' })
  @Column({ type: 'uuid', name: 'executor_id', nullable: true })
  executorId?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  calculateAllocation(
    departmentHeadcounts?: Record<Department, number>,
    customRatios?: Record<Department, number>,
    precision: number = 2,
  ): void {
    const multiplier = Math.pow(10, precision);
    let allocatedTotal = 0;

    if (this.allocationMethod === CostAllocationMethod.BY_HEADCOUNT && departmentHeadcounts) {
      this.totalHeadcount = Object.values(departmentHeadcounts).reduce((sum, count) => sum + count, 0);

      this.departmentAllocations = this.departmentAllocations.map((dept) => {
        const headcount = departmentHeadcounts[dept.department] || 0;
        const ratio = this.totalHeadcount > 0 ? headcount / this.totalHeadcount : 0;
        const allocatedAmount = Math.round(this.totalAmount * ratio * multiplier) / multiplier;
        allocatedTotal += allocatedAmount;

        return {
          ...dept,
          headcount,
          ratio: Math.round(ratio * 10000) / 10000,
          allocatedAmount,
          allocatedPercent: Math.round(ratio * 10000) / 100,
        };
      });
    } else if (this.allocationMethod === CostAllocationMethod.BY_RATIO) {
      this.departmentAllocations = this.departmentAllocations.map((dept) => {
        const ratio = dept.ratio || 0;
        const allocatedAmount = Math.round(this.totalAmount * ratio * multiplier) / multiplier;
        allocatedTotal += allocatedAmount;

        return {
          ...dept,
          allocatedAmount,
          allocatedPercent: Math.round(ratio * 10000) / 100,
        };
      });
    } else if (this.allocationMethod === CostAllocationMethod.CUSTOM && customRatios) {
      this.departmentAllocations = this.departmentAllocations.map((dept) => {
        const customRatio = customRatios[dept.department] || dept.customRatio || 0;
        const allocatedAmount = Math.round(this.totalAmount * customRatio * multiplier) / multiplier;
        allocatedTotal += allocatedAmount;

        return {
          ...dept,
          customRatio,
          allocatedAmount,
          allocatedPercent: Math.round(customRatio * 10000) / 100,
        };
      });
    }

    const roundingDiff = Math.round((this.totalAmount - allocatedTotal) * multiplier) / multiplier;
    if (Math.abs(roundingDiff) > 0 && this.departmentAllocations.length > 0) {
      const lastIndex = this.departmentAllocations.length - 1;
      this.departmentAllocations[lastIndex].allocatedAmount = Math.round(
        (this.departmentAllocations[lastIndex].allocatedAmount + roundingDiff) * multiplier,
      ) / multiplier;
    }
  }

  validateAllocation(): boolean {
    const totalAllocated = this.departmentAllocations.reduce(
      (sum, dept) => sum + dept.allocatedAmount,
      0,
    );
    const totalPercent = this.departmentAllocations.reduce(
      (sum, dept) => sum + dept.allocatedPercent,
      0,
    );

    const amountDiff = Math.abs(totalAllocated - this.totalAmount);
    const percentDiff = Math.abs(totalPercent - 100);

    return amountDiff < 0.01 && percentDiff < 0.01;
  }
}
