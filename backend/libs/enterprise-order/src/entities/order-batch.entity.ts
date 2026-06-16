import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { ShipmentStatus } from '@giftbox/common';
import { EnterpriseOrder } from './enterprise-order.entity';
import { OrderItem } from './order-item.entity';

@Entity('order_batches')
@Index(['orderId', 'batchNo'], { unique: true })
export class OrderBatch extends BaseEntityWithTenant {
  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'uuid', name: 'order_id' })
  orderId: string;

  @ApiProperty({ description: '批次号' })
  @Column({ type: 'varchar', length: 50, name: 'batch_no' })
  batchNo: string;

  @ApiProperty({ description: '批次名称' })
  @Column({ type: 'varchar', length: 200, name: 'batch_name', nullable: true })
  batchName?: string;

  @ApiProperty({ description: '发货状态', enum: ShipmentStatus })
  @Column({
    type: 'enum',
    enum: ShipmentStatus,
    default: ShipmentStatus.PENDING,
  })
  status: ShipmentStatus;

  @ApiProperty({ description: '商品数量' })
  @Column({ type: 'int', name: 'item_count', default: 0 })
  itemCount: number;

  @ApiProperty({ description: '批次金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  amount: number;

  @ApiProperty({ description: '计划发货日期' })
  @Column({ type: 'date', name: 'planned_ship_date', nullable: true })
  plannedShipDate?: Date;

  @ApiProperty({ description: '实际发货日期' })
  @Column({ type: 'date', name: 'actual_ship_date', nullable: true })
  actualShipDate?: Date;

  @ApiProperty({ description: '预计送达日期' })
  @Column({ type: 'date', name: 'estimated_delivery_date', nullable: true })
  estimatedDeliveryDate?: Date;

  @ApiProperty({ description: '实际送达日期' })
  @Column({ type: 'date', name: 'actual_delivery_date', nullable: true })
  actualDeliveryDate?: Date;

  @ApiProperty({ description: '物流单号' })
  @Column({ type: 'varchar', length: 100, name: 'tracking_no', nullable: true })
  trackingNo?: string;

  @ApiProperty({ description: '物流公司' })
  @Column({ type: 'varchar', length: 100, name: 'logistics_company', nullable: true })
  logisticsCompany?: string;

  @ApiProperty({ description: '发货仓库' })
  @Column({ type: 'varchar', length: 100, name: 'warehouse', nullable: true })
  warehouse?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ManyToOne(() => EnterpriseOrder, (order) => order.batches)
  @JoinColumn({ name: 'order_id' })
  order: EnterpriseOrder;

  @OneToMany(() => OrderItem, (item) => item.batch)
  items: OrderItem[];
}
