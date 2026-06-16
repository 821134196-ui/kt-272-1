import { Entity, Column, Index, ManyToOne, JoinColumn, OneToOne, OneToMany } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { ShipmentBatchStatus } from '../enums';
import { Shipment } from './shipment.entity';
import { ShippingLabel } from './shipping-label.entity';
import { Tracking } from './tracking.entity';

@Entity('shipment_batches')
@Index(['shipmentId', 'batchNumber'], { unique: true })
@Index(['status'])
export class ShipmentBatch extends BaseEntityWithTenant {
  @ApiProperty({ description: '发货单ID' })
  @Column({ type: 'uuid', name: 'shipment_id' })
  shipmentId: string;

  @ApiProperty({ description: '批次号' })
  @Column({ type: 'int', name: 'batch_number' })
  batchNumber: number;

  @ApiProperty({ description: '批次状态', enum: ShipmentBatchStatus })
  @Column({
    type: 'enum',
    enum: ShipmentBatchStatus,
    default: ShipmentBatchStatus.PENDING,
  })
  status: ShipmentBatchStatus;

  @ApiProperty({ description: '商品数量' })
  @Column({ type: 'int', default: 0 })
  quantity: number;

  @ApiProperty({ description: '商品明细' })
  @Column({ type: 'jsonb', name: 'item_details', nullable: true })
  itemDetails?: Array<{
    itemId: string;
    itemName: string;
    sku: string;
    quantity: number;
    price?: number;
  }>;

  @ApiProperty({ description: '仓库ID' })
  @Column({ type: 'uuid', name: 'warehouse_id', nullable: true })
  warehouseId?: string;

  @ApiProperty({ description: '仓库名称' })
  @Column({ type: 'varchar', length: 100, name: 'warehouse_name', nullable: true })
  warehouseName?: string;

  @ApiProperty({ description: '快递公司' })
  @Column({ type: 'varchar', length: 50, name: 'carrier_code', nullable: true })
  carrierCode?: string;

  @ApiProperty({ description: '快递单号' })
  @Column({ type: 'varchar', length: 50, name: 'tracking_number', nullable: true })
  trackingNumber?: string;

  @ApiProperty({ description: '打包时间' })
  @Column({ type: 'timestamp', name: 'packing_time', nullable: true })
  packingTime?: Date;

  @ApiProperty({ description: '发货时间' })
  @Column({ type: 'timestamp', name: 'ship_time', nullable: true })
  shipTime?: Date;

  @ApiProperty({ description: '送达时间' })
  @Column({ type: 'timestamp', name: 'delivery_time', nullable: true })
  deliveryTime?: Date;

  @ApiProperty({ description: '失败原因' })
  @Column({ type: 'text', name: 'failure_reason', nullable: true })
  failureReason?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '发货单' })
  @ManyToOne(() => Shipment, (shipment) => shipment.batches)
  @JoinColumn({ name: 'shipment_id' })
  shipment: Shipment;

  @ApiProperty({ description: '物流单' })
  @OneToOne(() => ShippingLabel, (label) => label.batch, {
    cascade: true,
    nullable: true,
  })
  shippingLabel?: ShippingLabel;

  @ApiProperty({ description: '物流跟踪记录' })
  @OneToMany(() => Tracking, (tracking) => tracking.batch, {
    cascade: true,
    eager: false,
  })
  trackingRecords: Tracking[];
}
