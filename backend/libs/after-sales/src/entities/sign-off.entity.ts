import {
  Entity,
  Column,
  Index,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { SignOffStatus, DamageSeverity } from '../enums';
import { AfterSalesRequest } from './after-sales-request.entity';

@Entity('sign_offs')
@Index(['shipmentId', 'employeeId'], { unique: true })
export class SignOff extends BaseEntityWithTenant {
  @ApiProperty({ description: '发货单ID' })
  @Column({ type: 'uuid', name: 'shipment_id' })
  shipmentId: string;

  @ApiProperty({ description: '运单号' })
  @Column({ type: 'varchar', length: 100, name: 'tracking_number' })
  trackingNumber: string;

  @ApiProperty({ description: '员工ID' })
  @Column({ type: 'uuid', name: 'employee_id' })
  employeeId: string;

  @ApiProperty({ description: '员工姓名' })
  @Column({ type: 'varchar', length: 100, name: 'employee_name' })
  employeeName: string;

  @ApiProperty({ description: '签收状态', enum: SignOffStatus })
  @Column({
    type: 'enum',
    enum: SignOffStatus,
    default: SignOffStatus.NORMAL,
    name: 'sign_off_status',
  })
  signOffStatus: SignOffStatus;

  @ApiProperty({ description: '签收时间' })
  @Column({ type: 'timestamp', name: 'sign_off_time' })
  signOffTime: Date;

  @ApiProperty({ description: '签收备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ApiProperty({ description: '破损程度', enum: DamageSeverity, required: false })
  @Column({
    type: 'enum',
    enum: DamageSeverity,
    nullable: true,
    name: 'damage_severity',
  })
  damageSeverity?: DamageSeverity;

  @ApiProperty({ description: '破损描述', required: false })
  @Column({ type: 'text', name: 'damage_description', nullable: true })
  damageDescription?: string;

  @ApiProperty({ description: '破损照片URL列表', type: [String], required: false })
  @Column({ type: 'simple-array', name: 'damage_photos', nullable: true })
  damagePhotos?: string[];

  @ApiProperty({ description: '拒收原因', required: false })
  @Column({ type: 'text', name: 'reject_reason', nullable: true })
  rejectReason?: string;

  @ApiProperty({ description: '是否已发起售后' })
  @Column({ type: 'boolean', name: 'has_after_sales', default: false })
  hasAfterSales: boolean;

  @ApiProperty({ description: '关联的售后申请', required: false })
  @OneToOne(() => AfterSalesRequest, (request) => request.signOff, {
    nullable: true,
  })
  @JoinColumn({ name: 'after_sales_request_id' })
  afterSalesRequest?: AfterSalesRequest;

  @ApiProperty({ description: '售后申请ID', required: false })
  @Column({ type: 'uuid', name: 'after_sales_request_id', nullable: true })
  afterSalesRequestId?: string;
}
