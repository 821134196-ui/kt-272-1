import { Entity, Column, Index, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { SupplierStatus, PaymentTerms } from '../enums';
import { SupplierLevel } from '../config/supplier.config';
import { SupplierItem } from './supplier-item.entity';
import { ProductionPlan } from './production-plan.entity';
import { IAddress } from '@giftbox/common';

@Entity('suppliers')
@Index(['supplierCode'], { unique: true })
@Index(['status'])
@Index(['contactPhone'])
export class Supplier extends BaseEntityWithTenant {
  @ApiProperty({ description: '供应商编码' })
  @Column({ type: 'varchar', length: 50, name: 'supplier_code' })
  supplierCode: string;

  @ApiProperty({ description: '供应商名称' })
  @Column({ type: 'varchar', length: 200, name: 'supplier_name' })
  supplierName: string;

  @ApiProperty({ description: '供应商简称' })
  @Column({ type: 'varchar', length: 100, name: 'short_name', nullable: true })
  shortName?: string;

  @ApiProperty({ description: '供应商状态', enum: SupplierStatus })
  @Column({
    type: 'enum',
    enum: SupplierStatus,
    default: SupplierStatus.PENDING,
  })
  status: SupplierStatus;

  @ApiProperty({ description: '供应商等级', enum: SupplierLevel })
  @Column({
    type: 'enum',
    enum: SupplierLevel,
    default: SupplierLevel.NORMAL,
  })
  level: SupplierLevel;

  @ApiProperty({ description: '联系人姓名' })
  @Column({ type: 'varchar', length: 50, name: 'contact_name' })
  contactName: string;

  @ApiProperty({ description: '联系人电话' })
  @Column({ type: 'varchar', length: 20, name: 'contact_phone' })
  contactPhone: string;

  @ApiProperty({ description: '联系人邮箱' })
  @Column({ type: 'varchar', length: 100, name: 'contact_email', nullable: true })
  contactEmail?: string;

  @ApiProperty({ description: '供应商地址' })
  @Column({ type: 'jsonb', nullable: true })
  address?: IAddress;

  @ApiProperty({ description: '营业执照号' })
  @Column({ type: 'varchar', length: 50, name: 'business_license', nullable: true })
  businessLicense?: string;

  @ApiProperty({ description: '税务登记号' })
  @Column({ type: 'varchar', length: 50, name: 'tax_registration_no', nullable: true })
  taxRegistrationNo?: string;

  @ApiProperty({ description: '开户银行' })
  @Column({ type: 'varchar', length: 100, name: 'bank_name', nullable: true })
  bankName?: string;

  @ApiProperty({ description: '银行账号' })
  @Column({ type: 'varchar', length: 50, name: 'bank_account', nullable: true })
  bankAccount?: string;

  @ApiProperty({ description: '付款条件', enum: PaymentTerms })
  @Column({
    type: 'enum',
    enum: PaymentTerms,
    default: PaymentTerms.NET_30,
  })
  paymentTerms: PaymentTerms;

  @ApiProperty({ description: '信用额度' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'credit_limit', default: 0 })
  creditLimit: number;

  @ApiProperty({ description: '已用信用额度' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'used_credit', default: 0 })
  usedCredit: number;

  @ApiProperty({ description: '生产周期（天）' })
  @Column({ type: 'int', name: 'production_cycle', default: 7 })
  productionCycle: number;

  @ApiProperty({ description: '配送周期（天）' })
  @Column({ type: 'int', name: 'delivery_cycle', default: 3 })
  deliveryCycle: number;

  @ApiProperty({ description: '最小起订量' })
  @Column({ type: 'int', name: 'min_order_quantity', default: 10 })
  minOrderQuantity: number;

  @ApiProperty({ description: '评分（1-5）' })
  @Column({ type: 'decimal', precision: 3, scale: 1, default: 0 })
  rating: number;

  @ApiProperty({ description: '完成订单数' })
  @Column({ type: 'int', name: 'completed_orders', default: 0 })
  completedOrders: number;

  @ApiProperty({ description: '按时交付率' })
  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'on_time_rate', default: 0 })
  onTimeRate: number;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '供应商品列表' })
  @OneToMany(() => SupplierItem, (item) => item.supplier, {
    cascade: true,
    eager: false,
  })
  items: SupplierItem[];

  @ApiProperty({ description: '生产计划列表' })
  @OneToMany(() => ProductionPlan, (plan) => plan.supplier, {
    cascade: true,
    eager: false,
  })
  productionPlans: ProductionPlan[];

  getAvailableCredit(): number {
    return this.creditLimit - this.usedCredit;
  }

  canPlaceOrder(amount: number): boolean {
    if (this.status !== SupplierStatus.ACTIVE) {
      return false;
    }
    return this.getAvailableCredit() >= amount;
  }
}
