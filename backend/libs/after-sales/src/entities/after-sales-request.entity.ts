import {
  Entity,
  Column,
  Index,
  OneToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { AfterSalesType, AfterSalesStatus, ReturnStatus } from '../enums';
import { SignOff } from './sign-off.entity';
import { AfterSalesItem } from './after-sales-item.entity';

@Entity('after_sales_requests')
@Index(['requestNo'], { unique: true })
@Index(['employeeId', 'status'])
@Index(['enterpriseId', 'status', 'type'])
export class AfterSalesRequest extends BaseEntityWithTenant {
  @ApiProperty({ description: '售后单号' })
  @Column({ type: 'varchar', length: 50, name: 'request_no' })
  requestNo: string;

  @ApiProperty({ description: '订单ID' })
  @Column({ type: 'uuid', name: 'order_id' })
  orderId: string;

  @ApiProperty({ description: '订单编号' })
  @Column({ type: 'varchar', length: 50, name: 'order_no' })
  orderNo: string;

  @ApiProperty({ description: '发货单ID' })
  @Column({ type: 'uuid', name: 'shipment_id' })
  shipmentId: string;

  @ApiProperty({ description: '员工ID' })
  @Column({ type: 'uuid', name: 'employee_id' })
  employeeId: string;

  @ApiProperty({ description: '员工姓名' })
  @Column({ type: 'varchar', length: 100, name: 'employee_name' })
  employeeName: string;

  @ApiProperty({ description: '售后类型', enum: AfterSalesType })
  @Column({
    type: 'enum',
    enum: AfterSalesType,
    name: 'type',
  })
  type: AfterSalesType;

  @ApiProperty({ description: '售后状态', enum: AfterSalesStatus })
  @Column({
    type: 'enum',
    enum: AfterSalesStatus,
    default: AfterSalesStatus.PENDING,
    name: 'status',
  })
  status: AfterSalesStatus;

  @ApiProperty({ description: '问题描述' })
  @Column({ type: 'text', name: 'problem_description' })
  problemDescription: string;

  @ApiProperty({ description: '凭证照片URL列表', type: [String], required: false })
  @Column({ type: 'simple-array', name: 'evidence_photos', nullable: true })
  evidencePhotos?: string[];

  @ApiProperty({ description: '申请时间' })
  @Column({ type: 'timestamp', name: 'apply_time' })
  applyTime: Date;

  @ApiProperty({ description: '审批人ID', required: false })
  @Column({ type: 'uuid', name: 'approver_id', nullable: true })
  approverId?: string;

  @ApiProperty({ description: '审批人姓名', required: false })
  @Column({ type: 'varchar', length: 100, name: 'approver_name', nullable: true })
  approverName?: string;

  @ApiProperty({ description: '审批时间', required: false })
  @Column({ type: 'timestamp', name: 'approve_time', nullable: true })
  approveTime?: Date;

  @ApiProperty({ description: '审批意见', required: false })
  @Column({ type: 'text', name: 'approval_comment', nullable: true })
  approvalComment?: string;

  @ApiProperty({ description: '驳回原因', required: false })
  @Column({ type: 'text', name: 'reject_reason', nullable: true })
  rejectReason?: string;

  @ApiProperty({ description: '退款金额（元）', required: false })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'refund_amount',
    nullable: true,
  })
  refundAmount?: number;

  @ApiProperty({ description: '退款时间', required: false })
  @Column({ type: 'timestamp', name: 'refund_time', nullable: true })
  refundTime?: string;

  @ApiProperty({ description: '退款凭证号', required: false })
  @Column({
    type: 'varchar',
    length: 100,
    name: 'refund_transaction_no',
    nullable: true,
  })
  refundTransactionNo?: string;

  @ApiProperty({ description: '新发货单ID（补发/换货）', required: false })
  @Column({ type: 'uuid', name: 'new_shipment_id', nullable: true })
  newShipmentId?: string;

  @ApiProperty({ description: '新运单号（补发/换货）', required: false })
  @Column({
    type: 'varchar',
    length: 100,
    name: 'new_tracking_number',
    nullable: true,
  })
  newTrackingNumber?: string;

  @ApiProperty({ description: '退货状态', enum: ReturnStatus, required: false })
  @Column({
    type: 'enum',
    enum: ReturnStatus,
    default: ReturnStatus.NOT_STARTED,
    name: 'return_status',
  })
  returnStatus: ReturnStatus;

  @ApiProperty({ description: '退货运单号', required: false })
  @Column({
    type: 'varchar',
    length: 100,
    name: 'return_tracking_number',
    nullable: true,
  })
  returnTrackingNumber?: string;

  @ApiProperty({ description: '退货签收时间', required: false })
  @Column({ type: 'timestamp', name: 'return_received_time', nullable: true })
  returnReceivedTime?: Date;

  @ApiProperty({ description: '验货备注', required: false })
  @Column({ type: 'text', name: 'inspection_remark', nullable: true })
  inspectionRemark?: string;

  @ApiProperty({ description: '完成时间', required: false })
  @Column({ type: 'timestamp', name: 'completed_time', nullable: true })
  completedTime?: Date;

  @ApiProperty({ description: '关闭原因', required: false })
  @Column({ type: 'text', name: 'close_reason', nullable: true })
  closeReason?: string;

  @ApiProperty({ description: '关联的签收记录' })
  @OneToOne(() => SignOff, (signOff) => signOff.afterSalesRequest, {
    nullable: true,
  })
  signOff?: SignOff;

  @ApiProperty({ description: '售后明细列表' })
  @OneToMany(() => AfterSalesItem, (item) => item.afterSalesRequest, {
    cascade: true,
  })
  items: AfterSalesItem[];

  @ApiProperty({ description: '状态变更历史', type: 'json', required: false })
  @Column({ type: 'json', name: 'status_history', nullable: true })
  statusHistory?: Array<{
    from: AfterSalesStatus;
    to: AfterSalesStatus;
    operator: string;
    operatorName: string;
    timestamp: Date;
    remark?: string;
  }>;
}
