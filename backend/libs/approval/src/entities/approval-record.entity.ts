import {
  Entity,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { ApprovalStatus } from '@giftbox/common';
import { ApprovalFlow } from './approval-flow.entity';
import { IApprovalStep } from '../interfaces/approval-flow.interface';

export enum RecordStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  ROLLBACKED = 'ROLLBACKED',
}

@Entity('approval_records')
@Index(['businessType', 'businessId'], { unique: false })
@Index(['flowId', 'status'], { unique: false })
@Index(['currentApproverId'], { unique: false })
export class ApprovalRecord extends BaseEntityWithTenant {
  @ApiProperty({ description: '审批流程ID' })
  @Column({ type: 'uuid', name: 'flow_id' })
  flowId: string;

  @ApiProperty({ description: '业务类型' })
  @Column({ type: 'varchar', length: 50, name: 'business_type' })
  businessType: string;

  @ApiProperty({ description: '业务ID' })
  @Column({ type: 'uuid', name: 'business_id' })
  businessId: string;

  @ApiProperty({ description: '审批标题' })
  @Column({ type: 'varchar', length: 200, name: 'title' })
  title: string;

  @ApiProperty({ description: '审批描述' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: '审批金额' })
  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true })
  amount?: number;

  @ApiProperty({ description: '申请人ID' })
  @Column({ type: 'uuid', name: 'applicant_id' })
  applicantId: string;

  @ApiProperty({ description: '申请人姓名' })
  @Column({ type: 'varchar', length: 100, name: 'applicant_name' })
  applicantName: string;

  @ApiProperty({ description: '申请人部门' })
  @Column({ type: 'varchar', length: 100, name: 'applicant_department', nullable: true })
  applicantDepartment?: string;

  @ApiProperty({ description: '审批状态', enum: ApprovalStatus })
  @Column({
    type: 'enum',
    enum: ApprovalStatus,
    default: ApprovalStatus.PENDING,
  })
  status: ApprovalStatus;

  @ApiProperty({ description: '当前步骤序号' })
  @Column({ type: 'int', name: 'current_step', default: 0 })
  currentStep: number;

  @ApiProperty({ description: '当前审批人ID' })
  @Column({ type: 'uuid', name: 'current_approver_id', nullable: true })
  currentApproverId?: string;

  @ApiProperty({ description: '当前审批人姓名' })
  @Column({ type: 'varchar', length: 100, name: 'current_approver_name', nullable: true })
  currentApproverName?: string;

  @ApiProperty({ description: '当前审批角色' })
  @Column({ type: 'varchar', length: 50, name: 'current_approver_role', nullable: true })
  currentApproverRole?: string;

  @ApiProperty({ description: '已完成的审批步骤', type: 'json' })
  @Column({ type: 'json', name: 'completed_steps', default: () => "'[]'" })
  completedSteps: Array<IApprovalStep & {
    approvalTime: Date;
    approverId: string;
    approverName: string;
    comment?: string;
  }>;

  @ApiProperty({ description: '待审批步骤', type: 'json' })
  @Column({ type: 'json', name: 'pending_steps', default: () => "'[]'" })
  pendingSteps: IApprovalStep[];

  @ApiProperty({ description: '审批意见' })
  @Column({ type: 'text', name: 'approval_comment', nullable: true })
  approvalComment?: string;

  @ApiProperty({ description: '驳回原因' })
  @Column({ type: 'text', name: 'reject_reason', nullable: true })
  rejectReason?: string;

  @ApiProperty({ description: '提交时间' })
  @Column({ type: 'timestamp', name: 'submitted_at', nullable: true })
  submittedAt?: Date;

  @ApiProperty({ description: '完成时间' })
  @Column({ type: 'timestamp', name: 'completed_at', nullable: true })
  completedAt?: Date;

  @ApiProperty({ description: '超时时间' })
  @Column({ type: 'timestamp', name: 'timeout_at', nullable: true })
  timeoutAt?: Date;

  @ApiProperty({ description: '扩展数据', type: 'json', nullable: true })
  @Column({ type: 'json', name: 'extra_data', nullable: true })
  extraData?: Record<string, any>;

  @ManyToOne(() => ApprovalFlow, (flow) => flow.records)
  @JoinColumn({ name: 'flow_id' })
  flow: ApprovalFlow;
}
