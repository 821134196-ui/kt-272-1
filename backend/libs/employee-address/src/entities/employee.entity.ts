import { Entity, Column, OneToMany, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { EmployeeAddress } from './employee-address.entity';

export enum EmployeeStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  LEFT = 'left',
}

export enum QuotaLevel {
  DEPARTMENT = 'department',
  POSITION = 'position',
  PERSONAL = 'personal',
}

@Entity('employees')
@Index(['enterpriseId', 'phone', 'name'], { unique: true })
@Index(['enterpriseId', 'employeeNo'], { unique: true })
export class Employee extends BaseEntityWithTenant {
  @ApiProperty({ description: '员工工号' })
  @Column({ type: 'varchar', length: 50, name: 'employee_no', nullable: false })
  employeeNo: string;

  @ApiProperty({ description: '姓名' })
  @Column({ type: 'varchar', length: 50, nullable: false })
  name: string;

  @ApiProperty({ description: '手机号' })
  @Column({ type: 'varchar', length: 20, nullable: false })
  phone: string;

  @ApiProperty({ description: '邮箱' })
  @Column({ type: 'varchar', length: 100, nullable: true })
  email?: string;

  @ApiProperty({ description: '部门' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  department: string;

  @ApiProperty({ description: '职位' })
  @Column({ type: 'varchar', length: 100, nullable: false })
  position: string;

  @ApiProperty({ description: '入职日期' })
  @Column({ type: 'date', name: 'hire_date', nullable: true })
  hireDate?: Date;

  @ApiProperty({ description: '员工状态', enum: EmployeeStatus })
  @Column({
    type: 'enum',
    enum: EmployeeStatus,
    default: EmployeeStatus.ACTIVE,
    nullable: false,
  })
  status: EmployeeStatus;

  @ApiProperty({ description: '个人礼盒预算额度（元）' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'personal_quota',
    nullable: true,
  })
  personalQuota?: number;

  @ApiProperty({ description: '职位礼盒预算额度（元）' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'position_quota',
    nullable: true,
  })
  positionQuota?: number;

  @ApiProperty({ description: '部门礼盒预算额度（元）' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'department_quota',
    nullable: true,
  })
  departmentQuota?: number;

  @ApiProperty({ description: '最终生效额度（元），优先级：个人 > 职位 > 部门' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'effective_quota',
    nullable: false,
    default: 0,
  })
  effectiveQuota: number;

  @ApiProperty({ description: '已使用额度（元）' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'used_quota',
    nullable: false,
    default: 0,
  })
  usedQuota: number;

  @ApiProperty({ description: '剩余可用额度（元）' })
  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    name: 'remaining_quota',
    nullable: false,
    default: 0,
  })
  remainingQuota: number;

  @ApiProperty({ description: '关联用户ID' })
  @Column({ type: 'uuid', name: 'user_id', nullable: true })
  userId?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @OneToMany(() => EmployeeAddress, (address) => address.employee, {
    cascade: true,
    eager: false,
  })
  addresses: EmployeeAddress[];
}
