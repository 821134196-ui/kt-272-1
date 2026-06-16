import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { TrackingEventType } from '../enums';
import { ShipmentBatch } from './shipment-batch.entity';

@Entity('tracking_records')
@Index(['batchId', 'eventTime'])
@Index(['trackingNumber'])
export class Tracking extends BaseEntityWithTenant {
  @ApiProperty({ description: '批次ID' })
  @Column({ type: 'uuid', name: 'batch_id' })
  batchId: string;

  @ApiProperty({ description: '快递单号' })
  @Column({ type: 'varchar', length: 50, name: 'tracking_number' })
  trackingNumber: string;

  @ApiProperty({ description: '快递公司编码' })
  @Column({ type: 'varchar', length: 50, name: 'carrier_code' })
  carrierCode: string;

  @ApiProperty({ description: '事件类型', enum: TrackingEventType })
  @Column({
    type: 'enum',
    enum: TrackingEventType,
  })
  eventType: TrackingEventType;

  @ApiProperty({ description: '事件描述' })
  @Column({ type: 'varchar', length: 500, name: 'event_description' })
  eventDescription: string;

  @ApiProperty({ description: '事件时间' })
  @Column({ type: 'timestamp', name: 'event_time' })
  eventTime: Date;

  @ApiProperty({ description: '事件发生地点' })
  @Column({ type: 'varchar', length: 200, name: 'event_location', nullable: true })
  eventLocation?: string;

  @ApiProperty({ description: '快递员姓名' })
  @Column({ type: 'varchar', length: 50, name: 'courier_name', nullable: true })
  courierName?: string;

  @ApiProperty({ description: '快递员电话' })
  @Column({ type: 'varchar', length: 20, name: 'courier_phone', nullable: true })
  courierPhone?: string;

  @ApiProperty({ description: '签收人' })
  @Column({ type: 'varchar', length: 50, name: 'signed_by', nullable: true })
  signedBy?: string;

  @ApiProperty({ description: '异常信息' })
  @Column({ type: 'text', name: 'exception_info', nullable: true })
  exceptionInfo?: string;

  @ApiProperty({ description: '数据来源' })
  @Column({ type: 'varchar', length: 50, name: 'data_source', default: 'API' })
  dataSource: string;

  @ApiProperty({ description: '原始数据' })
  @Column({ type: 'jsonb', name: 'raw_data', nullable: true })
  rawData?: any;

  @ApiProperty({ description: '批次' })
  @ManyToOne(() => ShipmentBatch, (batch) => batch.trackingRecords)
  @JoinColumn({ name: 'batch_id' })
  batch: ShipmentBatch;
}
