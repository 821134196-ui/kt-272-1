import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { ProductionPlanStatus, SupplierOrderStatus } from '../enums';
import { Supplier } from './supplier.entity';

@Entity('production_plans')
@Index(['planNo'], { unique: true })
@Index(['supplierId'])
@Index(['status'])
@Index(['orderId'])
export class ProductionPlan extends BaseEntityWithTenant {
  @ApiProperty({ description: '生产计划编号' })
  @Column({ type: 'varchar', length: 50, name: 'plan_no' })
  planNo: string;

  @ApiProperty({ description: '供应商ID' })
  @Column({ type: 'uuid', name: 'supplier_id' })
  supplierId: string;

  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'uuid', name: 'order_id', nullable: true })
  orderId?: string;

  @ApiProperty({ description: '订单编号' })
  @Column({ type: 'varchar', length: 50, name: 'order_no', nullable: true })
  orderNo?: string;

  @ApiProperty({ description: '计划状态', enum: ProductionPlanStatus })
  @Column({
    type: 'enum',
    enum: ProductionPlanStatus,
    default: ProductionPlanStatus.DRAFT,
  })
  status: ProductionPlanStatus;

  @ApiProperty({ description: '订单状态', enum: SupplierOrderStatus })
  @Column({
    type: 'enum',
    enum: SupplierOrderStatus,
    default: SupplierOrderStatus.PENDING,
  })
  orderStatus: SupplierOrderStatus;

  @ApiProperty({ description: '商品明细' })
  @Column({ type: 'jsonb', name: 'item_details' })
  itemDetails: Array<{
    itemId: string;
    itemName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    deliveredQuantity?: number;
  }>;

  @ApiProperty({ description: '总数量' })
  @Column({ type: 'int', name: 'total_quantity', default: 0 })
  totalQuantity: number;

  @ApiProperty({ description: '总金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_amount', default: 0 })
  totalAmount: number;

  @ApiProperty({ description: '已交付数量' })
  @Column({ type: 'int', name: 'delivered_quantity', default: 0 })
  deliveredQuantity: number;

  @ApiProperty({ description: '交付进度百分比' })
  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'delivery_progress', default: 0 })
  deliveryProgress: number;

  @ApiProperty({ description: '计划开始日期' })
  @Column({ type: 'timestamp', name: 'plan_start_date', nullable: true })
  planStartDate?: Date;

  @ApiProperty({ description: '计划完成日期' })
  @Column({ type: 'timestamp', name: 'plan_end_date', nullable: true })
  planEndDate?: Date;

  @ApiProperty({ description: '实际开始日期' })
  @Column({ type: 'timestamp', name: 'actual_start_date', nullable: true })
  actualStartDate?: Date;

  @ApiProperty({ description: '实际完成日期' })
  @Column({ type: 'timestamp', name: 'actual_end_date', nullable: true })
  actualEndDate?: Date;

  @ApiProperty({ description: '供应商接单时间' })
  @Column({ type: 'timestamp', name: 'accepted_at', nullable: true })
  acceptedAt?: Date;

  @ApiProperty({ description: '供应商发货时间' })
  @Column({ type: 'timestamp', name: 'shipped_at', nullable: true })
  shippedAt?: Date;

  @ApiProperty({ description: '预计到货时间' })
  @Column({ type: 'timestamp', name: 'expected_arrival_date', nullable: true })
  expectedArrivalDate?: Date;

  @ApiProperty({ description: '实际到货时间' })
  @Column({ type: 'timestamp', name: 'actual_arrival_date', nullable: true })
  actualArrivalDate?: Date;

  @ApiProperty({ description: '物流单号' })
  @Column({ type: 'varchar', length: 50, name: 'tracking_number', nullable: true })
  trackingNumber?: string;

  @ApiProperty({ description: '物流公司' })
  @Column({ type: 'varchar', length: 50, name: 'logistics_company', nullable: true })
  logisticsCompany?: string;

  @ApiProperty({ description: '拒绝原因' })
  @Column({ type: 'text', name: 'reject_reason', nullable: true })
  rejectReason?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '供应商' })
  @ManyToOne(() => Supplier, (supplier) => supplier.productionPlans)
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  calculateDeliveryProgress(): void {
    if (this.totalQuantity === 0) {
      this.deliveryProgress = 0;
      return;
    }
    this.deliveryProgress = Math.round((this.deliveredQuantity / this.totalQuantity) * 10000) / 100;
  }

  calculateTotals(): void {
    this.totalQuantity = this.itemDetails.reduce((sum, item) => sum + item.quantity, 0);
    this.totalAmount = this.itemDetails.reduce((sum, item) => sum + item.subtotal, 0);
    this.deliveredQuantity = this.itemDetails.reduce(
      (sum, item) => sum + (item.deliveredQuantity || 0),
      0,
    );
    this.calculateDeliveryProgress();
  }
}
