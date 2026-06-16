import { Entity, Column, Index, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { InvoiceStatus } from '../enums';
import { InvoiceType, Department } from '../config/finance.config';
import { CostAllocation } from './cost-allocation.entity';

@Entity('invoice')
export class Invoice extends BaseEntityWithTenant {
  @ApiProperty({ description: '发票编号' })
  @Column({ type: 'varchar', length: 50, name: 'invoice_no', unique: true })
  @Index()
  invoiceNo: string;

  @ApiProperty({ description: '发票类型' })
  @Column({ type: 'varchar', length: 20, name: 'invoice_type' })
  invoiceType: InvoiceType;

  @ApiProperty({ description: '发票状态' })
  @Column({ type: 'varchar', length: 20, default: InvoiceStatus.DRAFT })
  @Index()
  status: InvoiceStatus;

  @ApiProperty({ description: '关联订单ID' })
  @Column({ type: 'uuid', name: 'order_id', nullable: true })
  @Index()
  orderId?: string;

  @ApiProperty({ description: '关联订单编号' })
  @Column({ type: 'varchar', length: 50, name: 'order_no', nullable: true })
  orderNo?: string;

  @ApiProperty({ description: '开票金额（不含税）' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'amount_excluding_tax' })
  amountExcludingTax: number;

  @ApiProperty({ description: '税率' })
  @Column({ type: 'decimal', precision: 5, scale: 4, default: 0.13 })
  taxRate: number;

  @ApiProperty({ description: '税额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'tax_amount' })
  taxAmount: number;

  @ApiProperty({ description: '总金额（含税）' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_amount' })
  totalAmount: number;

  @ApiProperty({ description: '开票抬头' })
  @Column({ type: 'varchar', length: 200, name: 'invoice_title' })
  invoiceTitle: string;

  @ApiProperty({ description: '纳税人识别号' })
  @Column({ type: 'varchar', length: 50, name: 'taxpayer_id' })
  taxpayerId: string;

  @ApiProperty({ description: '开户银行' })
  @Column({ type: 'varchar', length: 100, name: 'bank_name', nullable: true })
  bankName?: string;

  @ApiProperty({ description: '银行账号' })
  @Column({ type: 'varchar', length: 50, name: 'bank_account', nullable: true })
  bankAccount?: string;

  @ApiProperty({ description: '联系电话' })
  @Column({ type: 'varchar', length: 20, name: 'contact_phone', nullable: true })
  contactPhone?: string;

  @ApiProperty({ description: '联系地址' })
  @Column({ type: 'varchar', length: 500, name: 'contact_address', nullable: true })
  contactAddress?: string;

  @ApiProperty({ description: '开票内容' })
  @Column({ type: 'jsonb', name: 'invoice_items', nullable: true })
  invoiceItems?: Array<{
    name: string;
    specification?: string;
    unit?: string;
    quantity: number;
    unitPrice: number;
    amount: number;
    taxRate: number;
    taxAmount: number;
  }>;

  @ApiProperty({ description: '开票日期' })
  @Column({ type: 'timestamp', name: 'invoice_date', nullable: true })
  invoiceDate?: Date;

  @ApiProperty({ description: '发票号码' })
  @Column({ type: 'varchar', length: 50, name: 'invoice_number', nullable: true })
  invoiceNumber?: string;

  @ApiProperty({ description: '发票代码' })
  @Column({ type: 'varchar', length: 50, name: 'invoice_code', nullable: true })
  invoiceCode?: string;

  @ApiProperty({ description: '付款日期' })
  @Column({ type: 'timestamp', name: 'payment_date', nullable: true })
  paymentDate?: Date;

  @ApiProperty({ description: '付款方式' })
  @Column({ type: 'varchar', length: 20, name: 'payment_method', nullable: true })
  paymentMethod?: string;

  @ApiProperty({ description: '付款凭证号' })
  @Column({ type: 'varchar', length: 100, name: 'payment_voucher_no', nullable: true })
  paymentVoucherNo?: string;

  @ApiProperty({ description: '审批人ID' })
  @Column({ type: 'uuid', name: 'approver_id', nullable: true })
  approverId?: string;

  @ApiProperty({ description: '审批意见' })
  @Column({ type: 'text', name: 'approval_remark', nullable: true })
  approvalRemark?: string;

  @ApiProperty({ description: '审批日期' })
  @Column({ type: 'timestamp', name: 'approval_date', nullable: true })
  approvalDate?: Date;

  @ApiProperty({ description: '归属部门' })
  @Column({ type: 'varchar', length: 20, name: 'department', nullable: true })
  department?: Department;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '成本分摊记录' })
  @OneToMany(() => CostAllocation, (allocation) => allocation.invoice)
  costAllocations?: CostAllocation[];

  calculateAmounts(): void {
    if (this.invoiceItems && this.invoiceItems.length > 0) {
      this.amountExcludingTax = this.invoiceItems.reduce((sum, item) => sum + item.amount, 0);
      this.taxAmount = this.invoiceItems.reduce((sum, item) => sum + item.taxAmount, 0);
    } else {
      this.taxAmount = Math.round(this.amountExcludingTax * this.taxRate * 100) / 100;
    }
    this.totalAmount = Math.round((this.amountExcludingTax + this.taxAmount) * 100) / 100;
  }
}
