import { Entity, Column, Index, OneToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { ShippingLabelFormat } from '../enums';
import { ShipmentBatch } from './shipment-batch.entity';

@Entity('shipping_labels')
@Index(['labelNo'], { unique: true })
@Index(['batchId'], { unique: true })
@Index(['carrierCode', 'trackingNumber'])
export class ShippingLabel extends BaseEntityWithTenant {
  @ApiProperty({ description: '批次ID' })
  @Column({ type: 'uuid', name: 'batch_id' })
  batchId: string;

  @ApiProperty({ description: '物流单号' })
  @Column({ type: 'varchar', length: 50, name: 'label_no' })
  labelNo: string;

  @ApiProperty({ description: '快递公司编码' })
  @Column({ type: 'varchar', length: 50, name: 'carrier_code' })
  carrierCode: string;

  @ApiProperty({ description: '快递公司名称' })
  @Column({ type: 'varchar', length: 100, name: 'carrier_name' })
  carrierName: string;

  @ApiProperty({ description: '快递单号' })
  @Column({ type: 'varchar', length: 50, name: 'tracking_number' })
  trackingNumber: string;

  @ApiProperty({ description: '发件人姓名' })
  @Column({ type: 'varchar', length: 50, name: 'sender_name' })
  senderName: string;

  @ApiProperty({ description: '发件人电话' })
  @Column({ type: 'varchar', length: 20, name: 'sender_phone' })
  senderPhone: string;

  @ApiProperty({ description: '发件人地址' })
  @Column({ type: 'jsonb', name: 'sender_address' })
  senderAddress: {
    province: string;
    city: string;
    district: string;
    detail: string;
    zipCode?: string;
  };

  @ApiProperty({ description: '收件人姓名' })
  @Column({ type: 'varchar', length: 50, name: 'recipient_name' })
  recipientName: string;

  @ApiProperty({ description: '收件人电话' })
  @Column({ type: 'varchar', length: 20, name: 'recipient_phone' })
  recipientPhone: string;

  @ApiProperty({ description: '收件人地址' })
  @Column({ type: 'jsonb', name: 'recipient_address' })
  recipientAddress: {
    province: string;
    city: string;
    district: string;
    detail: string;
    zipCode?: string;
  };

  @ApiProperty({ description: '物品名称' })
  @Column({ type: 'varchar', length: 200, name: 'goods_name' })
  goodsName: string;

  @ApiProperty({ description: '物品数量' })
  @Column({ type: 'int', name: 'goods_quantity', default: 1 })
  goodsQuantity: number;

  @ApiProperty({ description: '物品重量(kg)' })
  @Column({ type: 'decimal', precision: 10, scale: 3, name: 'goods_weight', nullable: true })
  goodsWeight?: number;

  @ApiProperty({ description: '物品体积(m³)' })
  @Column({ type: 'decimal', precision: 10, scale: 4, name: 'goods_volume', nullable: true })
  goodsVolume?: number;

  @ApiProperty({ description: '声明价值' })
  @Column({ type: 'decimal', precision: 12, scale: 2, name: 'declared_value', nullable: true })
  declaredValue?: number;

  @ApiProperty({ description: '运费' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'shipping_fee', default: 0 })
  shippingFee: number;

  @ApiProperty({ description: '标签格式', enum: ShippingLabelFormat })
  @Column({
    type: 'enum',
    enum: ShippingLabelFormat,
    default: ShippingLabelFormat.PDF,
  })
  format: ShippingLabelFormat;

  @ApiProperty({ description: '标签文件URL' })
  @Column({ type: 'varchar', length: 500, name: 'file_url', nullable: true })
  fileUrl?: string;

  @ApiProperty({ description: '是否已打印' })
  @Column({ type: 'boolean', name: 'is_printed', default: false })
  isPrinted: boolean;

  @ApiProperty({ description: '打印时间' })
  @Column({ type: 'timestamp', name: 'print_time', nullable: true })
  printTime?: Date;

  @ApiProperty({ description: '批次' })
  @OneToOne(() => ShipmentBatch, (batch) => batch.shippingLabel)
  @JoinColumn({ name: 'batch_id' })
  batch: ShipmentBatch;
}
