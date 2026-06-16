import {
  Entity,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { EnterpriseOrder } from './enterprise-order.entity';

export enum ContractStatus {
  DRAFT = 'DRAFT',
  PENDING_SIGNATURE = 'PENDING_SIGNATURE',
  SIGNED = 'SIGNED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
}

@Entity('contracts')
@Index(['orderId', 'contractNo'], { unique: true })
export class Contract extends BaseEntityWithTenant {
  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'uuid', name: 'order_id' })
  orderId: string;

  @ApiProperty({ description: '合同编号' })
  @Column({ type: 'varchar', length: 50, name: 'contract_no' })
  contractNo: string;

  @ApiProperty({ description: '合同名称' })
  @Column({ type: 'varchar', length: 200, name: 'contract_name' })
  contractName: string;

  @ApiProperty({ description: '合同状态', enum: ContractStatus })
  @Column({
    type: 'enum',
    enum: ContractStatus,
    default: ContractStatus.DRAFT,
  })
  status: ContractStatus;

  @ApiProperty({ description: '合同类型' })
  @Column({ type: 'varchar', length: 50, name: 'contract_type', nullable: true })
  contractType?: string;

  @ApiProperty({ description: '报价金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'quoted_amount', default: 0 })
  quotedAmount: number;

  @ApiProperty({ description: '优惠金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'discount_amount', default: 0 })
  discountAmount: number;

  @ApiProperty({ description: '最终金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'final_amount', default: 0 })
  finalAmount: number;

  @ApiProperty({ description: '付款方式' })
  @Column({ type: 'varchar', length: 50, name: 'payment_method', nullable: true })
  paymentMethod?: string;

  @ApiProperty({ description: '付款条款' })
  @Column({ type: 'text', name: 'payment_terms', nullable: true })
  paymentTerms?: string;

  @ApiProperty({ description: '报价有效期' })
  @Column({ type: 'date', name: 'valid_until', nullable: true })
  validUntil?: Date;

  @ApiProperty({ description: '合同签署日期' })
  @Column({ type: 'date', name: 'signed_date', nullable: true })
  signedDate?: Date;

  @ApiProperty({ description: '合同生效日期' })
  @Column({ type: 'date', name: 'effective_date', nullable: true })
  effectiveDate?: Date;

  @ApiProperty({ description: '合同到期日期' })
  @Column({ type: 'date', name: 'expiry_date', nullable: true })
  expiryDate?: Date;

  @ApiProperty({ description: '供应商ID' })
  @Column({ type: 'uuid', name: 'supplier_id', nullable: true })
  supplierId?: string;

  @ApiProperty({ description: '供应商名称' })
  @Column({ type: 'varchar', length: 200, name: 'supplier_name', nullable: true })
  supplierName?: string;

  @ApiProperty({ description: '报价明细' })
  @Column({ type: 'json', name: 'quotation_items', nullable: true })
  quotationItems?: Array<{
    itemId: string;
    itemName: string;
    description?: string;
    unitPrice: number;
    quantity: number;
    subtotal: number;
    discount?: number;
  }>;

  @ApiProperty({ description: '特殊条款' })
  @Column({ type: 'text', name: 'special_terms', nullable: true })
  specialTerms?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ManyToOne(() => EnterpriseOrder, (order) => order.contracts)
  @JoinColumn({ name: 'order_id' })
  order: EnterpriseOrder;
}
