import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';
import { Employee } from './employee.entity';

export enum AddressType {
  HOME = 'home',
  WORK = 'work',
  OTHER = 'other',
}

export enum AddressStatus {
  VERIFIED = 'verified',
  PENDING = 'pending',
  INVALID = 'invalid',
}

@Entity('employee_addresses')
@Index(['employeeId', 'isDefault'], { unique: true, where: 'is_default = true' })
export class EmployeeAddress extends BaseEntityWithTenant {
  @ApiProperty({ description: '员工ID' })
  @Column({ type: 'uuid', name: 'employee_id', nullable: false })
  employeeId: string;

  @ApiProperty({ description: '收件人姓名' })
  @Column({ type: 'varchar', length: 50, name: 'recipient_name', nullable: false })
  recipientName: string;

  @ApiProperty({ description: '收件人手机号' })
  @Column({ type: 'varchar', length: 20, name: 'recipient_phone', nullable: false })
  recipientPhone: string;

  @ApiProperty({ description: '省份' })
  @Column({ type: 'varchar', length: 50, nullable: false })
  province: string;

  @ApiProperty({ description: '城市' })
  @Column({ type: 'varchar', length: 50, nullable: false })
  city: string;

  @ApiProperty({ description: '区县' })
  @Column({ type: 'varchar', length: 50, nullable: false })
  district: string;

  @ApiProperty({ description: '详细地址' })
  @Column({ type: 'varchar', length: 500, name: 'detail_address', nullable: false })
  detailAddress: string;

  @ApiProperty({ description: '完整地址（省市区+详细地址）' })
  @Column({ type: 'varchar', length: 650, name: 'full_address', nullable: false })
  fullAddress: string;

  @ApiProperty({ description: '邮政编码' })
  @Column({ type: 'varchar', length: 10, name: 'postal_code', nullable: true })
  postalCode?: string;

  @ApiProperty({ description: '地址类型', enum: AddressType })
  @Column({
    type: 'enum',
    enum: AddressType,
    default: AddressType.HOME,
    nullable: false,
  })
  type: AddressType;

  @ApiProperty({ description: '地址状态', enum: AddressStatus })
  @Column({
    type: 'enum',
    enum: AddressStatus,
    default: AddressStatus.PENDING,
    nullable: false,
  })
  status: AddressStatus;

  @ApiProperty({ description: '是否为默认地址' })
  @Column({ type: 'boolean', name: 'is_default', nullable: false, default: false })
  isDefault: boolean;

  @ApiProperty({ description: '经度' })
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude?: number;

  @ApiProperty({ description: '纬度' })
  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude?: number;

  @ApiProperty({ description: '标签（如：家、公司、父母家等）' })
  @Column({ type: 'varchar', length: 50, nullable: true })
  tag?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;

  @ManyToOne(() => Employee, (employee) => employee.addresses, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;
}
