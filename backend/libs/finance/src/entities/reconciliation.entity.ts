import { Entity, Column, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { ReconciliationStatus, PaymentMethod } from '../enums';

@Entity('reconciliation')
export class Reconciliation extends BaseEntityWithTenant {
  @ApiProperty({ description: '对账编号' })
  @Column({ type: 'varchar', length: 50, name: 'reconciliation_no', unique: true })
  @Index()
  reconciliationNo: string;

  @ApiProperty({ description: '对账状态' })
  @Column({ type: 'varchar', length: 20, default: ReconciliationStatus.PENDING })
  @Index()
  status: ReconciliationStatus;

  @ApiProperty({ description: '对账周期开始日期' })
  @Column({ type: 'date', name: 'period_start' })
  periodStart: Date;

  @ApiProperty({ description: '对账周期结束日期' })
  @Column({ type: 'date', name: 'period_end' })
  periodEnd: Date;

  @ApiProperty({ description: '对账类型' })
  @Column({ type: 'varchar', length: 20, name: 'reconciliation_type', default: 'MONTHLY' })
  reconciliationType: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'CUSTOM';

  @ApiProperty({ description: '关联供应商ID' })
  @Column({ type: 'uuid', name: 'supplier_id', nullable: true })
  @Index()
  supplierId?: string;

  @ApiProperty({ description: '关联供应商名称' })
  @Column({ type: 'varchar', length: 200, name: 'supplier_name', nullable: true })
  supplierName?: string;

  @ApiProperty({ description: '系统记录金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'system_amount', default: 0 })
  systemAmount: number;

  @ApiProperty({ description: '对账单金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'statement_amount', default: 0 })
  statementAmount: number;

  @ApiProperty({ description: '差异金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'difference_amount', default: 0 })
  differenceAmount: number;

  @ApiProperty({ description: '已匹配金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'matched_amount', default: 0 })
  matchedAmount: number;

  @ApiProperty({ description: '未匹配金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'unmatched_amount', default: 0 })
  unmatchedAmount: number;

  @ApiProperty({ description: '匹配率' })
  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'match_rate', default: 0 })
  matchRate: number;

  @ApiProperty({ description: '系统记录数' })
  @Column({ type: 'int', name: 'system_record_count', default: 0 })
  systemRecordCount: number;

  @ApiProperty({ description: '对账单记录数' })
  @Column({ type: 'int', name: 'statement_record_count', default: 0 })
  statementRecordCount: number;

  @ApiProperty({ description: '已匹配记录数' })
  @Column({ type: 'int', name: 'matched_record_count', default: 0 })
  matchedRecordCount: number;

  @ApiProperty({ description: '未匹配记录数' })
  @Column({ type: 'int', name: 'unmatched_record_count', default: 0 })
  unmatchedRecordCount: number;

  @ApiProperty({ description: '对账单明细' })
  @Column({ type: 'jsonb', name: 'statement_details', nullable: true })
  statementDetails?: Array<{
    date: Date;
    description: string;
    amount: number;
    paymentMethod?: PaymentMethod;
    transactionNo?: string;
    matched?: boolean;
    matchedRecordId?: string;
    remark?: string;
  }>;

  @ApiProperty({ description: '系统记录明细' })
  @Column({ type: 'jsonb', name: 'system_details', nullable: true })
  systemDetails?: Array<{
    date: Date;
    description: string;
    amount: number;
    orderId?: string;
    orderNo?: string;
    invoiceId?: string;
    invoiceNo?: string;
    matched?: boolean;
    matchedRecordId?: string;
    remark?: string;
  }>;

  @ApiProperty({ description: '差异明细' })
  @Column({ type: 'jsonb', name: 'difference_details', nullable: true })
  differenceDetails?: Array<{
    type: 'SYSTEM_ONLY' | 'STATEMENT_ONLY' | 'AMOUNT_DIFFERENCE';
    description: string;
    systemAmount?: number;
    statementAmount?: number;
    difference: number;
    status: 'PENDING' | 'RESOLVED' | 'WRITTEN_OFF';
    resolution?: string;
  }>;

  @ApiProperty({ description: '争议说明' })
  @Column({ type: 'text', name: 'dispute_note', nullable: true })
  disputeNote?: string;

  @ApiProperty({ description: '解决说明' })
  @Column({ type: 'text', name: 'resolution_note', nullable: true })
  resolutionNote?: string;

  @ApiProperty({ description: '对账人ID' })
  @Column({ type: 'uuid', name: 'reconciler_id', nullable: true })
  reconcilerId?: string;

  @ApiProperty({ description: '对账完成日期' })
  @Column({ type: 'timestamp', name: 'completed_date', nullable: true })
  completedDate?: Date;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  calculateSummary(): void {
    this.differenceAmount = Math.round((this.systemAmount - this.statementAmount) * 100) / 100;
    this.unmatchedAmount = Math.round((this.systemAmount - this.matchedAmount) * 100) / 100;
    this.matchRate = this.systemAmount > 0
      ? Math.round((this.matchedAmount / this.systemAmount) * 10000) / 100
      : 0;
    this.unmatchedRecordCount = this.systemRecordCount - this.matchedRecordCount;
  }
}
