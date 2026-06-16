import {
  Entity,
  Column,
  Index,
  OneToMany,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { IApprovalStep } from '../interfaces/approval-flow.interface';
import { ApprovalRecord } from './approval-record.entity';

export enum FlowType {
  ORDER_APPROVAL = 'ORDER_APPROVAL',
  CONTRACT_APPROVAL = 'CONTRACT_APPROVAL',
  EXPENSE_APPROVAL = 'EXPENSE_APPROVAL',
  PURCHASE_APPROVAL = 'PURCHASE_APPROVAL',
  LEAVE_APPROVAL = 'LEAVE_APPROVAL',
  CUSTOM = 'CUSTOM',
}

export enum FlowStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DEPRECATED = 'DEPRECATED',
}

@Entity('approval_flows')
@Index(['enterpriseId', 'flowType', 'version'], { unique: true })
export class ApprovalFlow extends BaseEntityWithTenant {
  @ApiProperty({ description: '流程名称' })
  @Column({ type: 'varchar', length: 200, name: 'flow_name' })
  flowName: string;

  @ApiProperty({ description: '流程编码' })
  @Column({ type: 'varchar', length: 100, name: 'flow_code' })
  flowCode: string;

  @ApiProperty({ description: '流程类型', enum: FlowType })
  @Column({
    type: 'enum',
    enum: FlowType,
    default: FlowType.CUSTOM,
    name: 'flow_type',
  })
  flowType: FlowType;

  @ApiProperty({ description: '流程版本' })
  @Column({ type: 'int', default: 1 })
  version: number;

  @ApiProperty({ description: '流程状态', enum: FlowStatus })
  @Column({
    type: 'enum',
    enum: FlowStatus,
    default: FlowStatus.ACTIVE,
  })
  status: FlowStatus;

  @ApiProperty({ description: '流程描述' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: '审批步骤配置', type: 'json' })
  @Column({ type: 'json', name: 'approval_steps' })
  approvalSteps: IApprovalStep[];

  @ApiProperty({ description: '触发条件', type: 'json', nullable: true })
  @Column({ type: 'json', name: 'trigger_conditions', nullable: true })
  triggerConditions?: {
    minAmount?: number;
    maxAmount?: number;
    departments?: string[];
    roles?: string[];
    extraConditions?: Record<string, any>;
  };

  @ApiProperty({ description: '是否需要通知' })
  @Column({ type: 'boolean', name: 'need_notification', default: true })
  needNotification: boolean;

  @ApiProperty({ description: '通知方式', type: 'simple-array', nullable: true })
  @Column({ type: 'simple-array', name: 'notification_types', nullable: true })
  notificationTypes?: string[];

  @ApiProperty({ description: '审批超时时间（小时）' })
  @Column({ type: 'int', name: 'timeout_hours', nullable: true })
  timeoutHours?: number;

  @ApiProperty({ description: '是否允许撤回' })
  @Column({ type: 'boolean', name: 'allow_rollback', default: true })
  allowRollback: boolean;

  @ApiProperty({ description: '是否允许委派' })
  @Column({ type: 'boolean', name: 'allow_delegate', default: false })
  allowDelegate: boolean;

  @ApiProperty({ description: '适用部门' })
  @Column({ type: 'simple-array', name: 'applicable_departments', nullable: true })
  applicableDepartments?: string[];

  @ApiProperty({ description: '适用角色' })
  @Column({ type: 'simple-array', name: 'applicable_roles', nullable: true })
  applicableRoles?: string[];

  @OneToMany(() => ApprovalRecord, (record) => record.flow)
  records: ApprovalRecord[];
}
