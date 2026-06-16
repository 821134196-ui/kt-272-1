import { Entity, Column, Index } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { BaseEntityWithTenant } from '@giftbox/common';

export enum ImportStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

export enum ImportFileType {
  EXCEL = 'excel',
  CSV = 'csv',
}

@Entity('employee_batch_imports')
@Index(['enterpriseId', 'status'])
export class EmployeeBatchImport extends BaseEntityWithTenant {
  @ApiProperty({ description: '导入批次号' })
  @Column({ type: 'varchar', length: 50, name: 'batch_no', nullable: false, unique: true })
  batchNo: string;

  @ApiProperty({ description: '导入文件名' })
  @Column({ type: 'varchar', length: 255, name: 'file_name', nullable: false })
  fileName: string;

  @ApiProperty({ description: '文件类型', enum: ImportFileType })
  @Column({
    type: 'enum',
    enum: ImportFileType,
    nullable: false,
  })
  fileType: ImportFileType;

  @ApiProperty({ description: '文件大小（字节）' })
  @Column({ type: 'bigint', name: 'file_size', nullable: true })
  fileSize?: number;

  @ApiProperty({ description: '导入状态', enum: ImportStatus })
  @Column({
    type: 'enum',
    enum: ImportStatus,
    default: ImportStatus.PENDING,
    nullable: false,
  })
  status: ImportStatus;

  @ApiProperty({ description: '总记录数' })
  @Column({ type: 'int', name: 'total_count', nullable: false, default: 0 })
  totalCount: number;

  @ApiProperty({ description: '成功数量' })
  @Column({ type: 'int', name: 'success_count', nullable: false, default: 0 })
  successCount: number;

  @ApiProperty({ description: '失败数量' })
  @Column({ type: 'int', name: 'failed_count', nullable: false, default: 0 })
  failedCount: number;

  @ApiProperty({ description: '跳过数量（重复等）' })
  @Column({ type: 'int', name: 'skipped_count', nullable: false, default: 0 })
  skippedCount: number;

  @ApiProperty({ description: '错误详情（JSON格式存储）' })
  @Column({ type: 'json', name: 'error_details', nullable: true })
  errorDetails?: Array<{
    rowIndex: number;
    employeeNo?: string;
    name?: string;
    phone?: string;
    errors: string[];
  }>;

  @ApiProperty({ description: '开始处理时间' })
  @Column({ type: 'timestamp', name: 'started_at', nullable: true })
  startedAt?: Date;

  @ApiProperty({ description: '处理完成时间' })
  @Column({ type: 'timestamp', name: 'completed_at', nullable: true })
  completedAt?: Date;

  @ApiProperty({ description: '处理耗时（秒）' })
  @Column({ type: 'decimal', precision: 10, scale: 2, name: 'duration', nullable: true })
  duration?: number;

  @ApiProperty({ description: '错误信息' })
  @Column({ type: 'text', name: 'error_message', nullable: true })
  errorMessage?: string;

  @ApiProperty({ description: '备注' })
  @Column({ type: 'text', nullable: true })
  remark?: string;
}
