import {
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  Column,
  Index,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

export abstract class BaseEntity {
  @ApiProperty({ description: '主键ID' })
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ description: '创建时间' })
  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  @Index()
  createdAt: Date;

  @ApiProperty({ description: '更新时间' })
  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt: Date;

  @ApiProperty({ description: '删除时间' })
  @DeleteDateColumn({ type: 'timestamp', name: 'deleted_at', nullable: true })
  deletedAt?: Date;

  @ApiProperty({ description: '创建人ID' })
  @Column({ type: 'uuid', name: 'created_by', nullable: true })
  createdBy?: string;

  @ApiProperty({ description: '更新人ID' })
  @Column({ type: 'uuid', name: 'updated_by', nullable: true })
  updatedBy?: string;
}

export abstract class BaseEntityWithTenant extends BaseEntity {
  @ApiProperty({ description: '租户ID' })
  @Column({ type: 'uuid', name: 'tenant_id', nullable: true })
  @Index()
  tenantId?: string;

  @ApiProperty({ description: '企业ID' })
  @Column({ type: 'uuid', name: 'enterprise_id', nullable: true })
  @Index()
  enterpriseId?: string;
}
