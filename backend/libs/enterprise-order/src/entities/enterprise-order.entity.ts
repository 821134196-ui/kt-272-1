import {
  Entity,
  Column,
  Index,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { OrderStatus, ShipmentStatus } from '@giftbox/common';
import { OrderItem } from './order-item.entity';
import { OrderBatch } from './order-batch.entity';
import { Contract } from './contract.entity';

@Entity('enterprise_orders')
@Index(['enterpriseId', 'orderNo'], { unique: true })
export class EnterpriseOrder extends BaseEntityWithTenant {
  @ApiProperty({ description: '订单编号' })
  @Column({ type: 'varchar', length: 50, name: 'order_no' })
  orderNo: string;

  @ApiProperty({ description: '订单名称' })
  @Column({ type: 'varchar', length: 200, name: 'order_name' })
  orderName: string;

  @ApiProperty({ description: '订单描述' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: '订单状态', enum: OrderStatus })
  @Column({
    type: 'enum',
    enum: OrderStatus,
    default: OrderStatus.DRAFT,
  })
  status: OrderStatus;

  @ApiProperty({ description: '总金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'total_amount', default: 0 })
  totalAmount: number;

  @ApiProperty({ description: '已使用预算' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'used_budget', default: 0 })
  usedBudget: number;

  @ApiProperty({ description: '订单明细数量' })
  @Column({ type: 'int', name: 'item_count', default: 0 })
  itemCount: number;

  @ApiProperty({ description: '已发货批次数量' })
  @Column({ type: 'int', name: 'shipped_batch_count', default: 0 })
  shippedBatchCount: number;

  @ApiProperty({ description: '总批次数量' })
  @Column({ type: 'int', name: 'total_batch_count', default: 0 })
  totalBatchCount: number;

  @ApiProperty({ description: '发货状态', enum: ShipmentStatus })
  @Column({
    type: 'enum',
    enum: ShipmentStatus,
    default: ShipmentStatus.PENDING,
    name: 'shipment_status',
  })
  shipmentStatus: ShipmentStatus;

  @ApiProperty({ description: '期望交付日期' })
  @Column({ type: 'date', name: 'expected_delivery_date', nullable: true })
  expectedDeliveryDate?: Date;

  @ApiProperty({ description: '实际交付日期' })
  @Column({ type: 'date', name: 'actual_delivery_date', nullable: true })
  actualDeliveryDate?: Date;

  @ApiProperty({ description: '订单来源' })
  @Column({ type: 'varchar', length: 50, name: 'order_source', nullable: true })
  orderSource?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '审批流程ID' })
  @Column({ type: 'uuid', name: 'approval_flow_id', nullable: true })
  approvalFlowId?: string;

  @OneToMany(() => OrderItem, (item) => item.order)
  items: OrderItem[];

  @OneToMany(() => OrderBatch, (batch) => batch.order)
  batches: OrderBatch[];

  @OneToMany(() => Contract, (contract) => contract.order)
  contracts: Contract[];
}
