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
import { OrderBatch } from './order-batch.entity';

@Entity('order_items')
@Index(['orderId', 'employeeId'], { unique: true })
export class OrderItem extends BaseEntityWithTenant {
  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'uuid', name: 'order_id' })
  orderId: string;

  @ApiProperty({ description: '员工ID' })
  @Column({ type: 'uuid', name: 'employee_id' })
  employeeId: string;

  @ApiProperty({ description: '员工姓名' })
  @Column({ type: 'varchar', length: 100, name: 'employee_name' })
  employeeName: string;

  @ApiProperty({ description: '员工部门' })
  @Column({ type: 'varchar', length: 100, name: 'employee_department', nullable: true })
  employeeDepartment?: string;

  @ApiProperty({ description: '礼盒模板ID' })
  @Column({ type: 'uuid', name: 'template_id', nullable: true })
  templateId?: string;

  @ApiProperty({ description: '礼盒模板名称' })
  @Column({ type: 'varchar', length: 200, name: 'template_name', nullable: true })
  templateName?: string;

  @ApiProperty({ description: '商品ID列表' })
  @Column({ type: 'json', name: 'item_ids', nullable: true })
  itemIds?: string[];

  @ApiProperty({ description: '单价' })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  unitPrice: number;

  @ApiProperty({ description: '数量' })
  @Column({ type: 'int', default: 1 })
  quantity: number;

  @ApiProperty({ description: '小计金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  subtotal: number;

  @ApiProperty({ description: '收货地址' })
  @Column({ type: 'json', name: 'shipping_address', nullable: true })
  shippingAddress?: {
    province: string;
    city: string;
    district: string;
    detail: string;
    zipCode?: string;
    receiverName: string;
    receiverPhone: string;
  };

  @ApiProperty({ description: '批次ID' })
  @Column({ type: 'uuid', name: 'batch_id', nullable: true })
  batchId?: string;

  @ApiProperty({ description: '是否已发货' })
  @Column({ type: 'boolean', name: 'is_shipped', default: false })
  isShipped: boolean;

  @ApiProperty({ description: '发货时间' })
  @Column({ type: 'timestamp', name: 'shipped_at', nullable: true })
  shippedAt?: Date;

  @ApiProperty({ description: '物流单号' })
  @Column({ type: 'varchar', length: 100, name: 'tracking_no', nullable: true })
  trackingNo?: string;

  @ApiProperty({ description: '物流公司' })
  @Column({ type: 'varchar', length: 100, name: 'logistics_company', nullable: true })
  logisticsCompany?: string;

  @ManyToOne(() => EnterpriseOrder, (order) => order.items)
  @JoinColumn({ name: 'order_id' })
  order: EnterpriseOrder;

  @ManyToOne(() => OrderBatch, (batch) => batch.items, { nullable: true })
  @JoinColumn({ name: 'batch_id' })
  batch?: OrderBatch;
}
