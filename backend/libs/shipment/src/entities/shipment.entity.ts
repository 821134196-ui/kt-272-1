import { Entity, Column, Index, OneToMany, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { ShipmentStatus, ShipmentBatchStatus } from '../enums';
import { ShipmentBatch } from './shipment-batch.entity';
import { StockReplacement } from './stock-replacement.entity';
import { IAddress } from '@giftbox/common';

@Entity('shipments')
@Index(['orderId'], { unique: true })
@Index(['status'])
@Index(['recipientPhone'])
export class Shipment extends BaseEntityWithTenant {
  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'uuid', name: 'order_id' })
  orderId: string;

  @ApiProperty({ description: '订单编号' })
  @Column({ type: 'varchar', length: 50, name: 'order_no' })
  orderNo: string;

  @ApiProperty({ description: '发货状态', enum: ShipmentStatus })
  @Column({
    type: 'enum',
    enum: ShipmentStatus,
    default: ShipmentStatus.PENDING,
  })
  status: ShipmentStatus;

  @ApiProperty({ description: '收件人姓名' })
  @Column({ type: 'varchar', length: 50, name: 'recipient_name' })
  recipientName: string;

  @ApiProperty({ description: '收件人电话' })
  @Column({ type: 'varchar', length: 20, name: 'recipient_phone' })
  recipientPhone: string;

  @ApiProperty({ description: '收件地址' })
  @Column({ type: 'jsonb', name: 'recipient_address' })
  recipientAddress: IAddress;

  @ApiProperty({ description: '商品总数' })
  @Column({ type: 'int', name: 'total_quantity', default: 0 })
  totalQuantity: number;

  @ApiProperty({ description: '已发货数量' })
  @Column({ type: 'int', name: 'shipped_quantity', default: 0 })
  shippedQuantity: number;

  @ApiProperty({ description: '批次总数' })
  @Column({ type: 'int', name: 'batch_count', default: 1 })
  batchCount: number;

  @ApiProperty({ description: '已完成批次数' })
  @Column({ type: 'int', name: 'completed_batch_count', default: 0 })
  completedBatchCount: number;

  @ApiProperty({ description: '发货进度百分比' })
  @Column({ type: 'decimal', precision: 5, scale: 2, name: 'progress_percent', default: 0 })
  progressPercent: number;

  @ApiProperty({ description: '预计送达日期' })
  @Column({ type: 'timestamp', name: 'estimated_delivery_date', nullable: true })
  estimatedDeliveryDate?: Date;

  @ApiProperty({ description: '实际发货日期' })
  @Column({ type: 'timestamp', name: 'actual_ship_date', nullable: true })
  actualShipDate?: Date;

  @ApiProperty({ description: '实际送达日期' })
  @Column({ type: 'timestamp', name: 'actual_delivery_date', nullable: true })
  actualDeliveryDate?: Date;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '分批发货批次' })
  @OneToMany(() => ShipmentBatch, (batch) => batch.shipment, {
    cascade: true,
    eager: false,
  })
  batches: ShipmentBatch[];

  @ApiProperty({ description: '缺货替换记录' })
  @OneToMany(() => StockReplacement, (replacement) => replacement.shipment, {
    cascade: true,
    eager: false,
  })
  replacements: StockReplacement[];

  calculateProgress(): void {
    if (this.batchCount === 0) {
      this.progressPercent = 0;
      return;
    }

    if (this.batches && this.batches.length > 0) {
      const totalWeight = this.batches.reduce((sum, batch) => sum + batch.quantity, 0);
      if (totalWeight > 0) {
        const completedWeight = this.batches
          .filter((b) => b.status === ShipmentBatchStatus.DELIVERED)
          .reduce((sum, batch) => sum + batch.quantity, 0);
        const shippedWeight = this.batches
          .filter((b) => b.status === ShipmentBatchStatus.SHIPPED || b.status === ShipmentBatchStatus.IN_TRANSIT)
          .reduce((sum, batch) => sum + batch.quantity, 0);
        this.progressPercent = Math.round(((completedWeight * 100 + shippedWeight * 50) / totalWeight) * 100) / 100;
      }
    } else {
      this.progressPercent = Math.round((this.completedBatchCount / this.batchCount) * 10000) / 100;
    }

    this.shippedQuantity = this.batches
      ? this.batches.filter((b) => b.status !== ShipmentBatchStatus.PENDING && b.status !== ShipmentBatchStatus.PACKING)
          .reduce((sum, b) => sum + b.quantity, 0)
      : 0;
  }
}
