import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';

export enum ImportMode {
  CREATE_ONLY = 'create_only',
  UPDATE_ONLY = 'update_only',
  UPSERT = 'upsert',
}

export class ImportEmployeesDto {
  @ApiProperty({ description: '导入模式', enum: ImportMode, default: ImportMode.UPSERT })
  @IsEnum(ImportMode)
  mode: ImportMode = ImportMode.UPSERT;

  @ApiPropertyOptional({ description: '是否跳过重复记录', default: true })
  @IsOptional()
  @IsBoolean()
  skipDuplicates?: boolean = true;

  @ApiPropertyOptional({ description: '是否验证地址', default: true })
  @IsOptional()
  @IsBoolean()
  validateAddress?: boolean = true;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class ImportEmployeesResponseDto {
  @ApiProperty({ description: '批次号' })
  batchNo: string;

  @ApiProperty({ description: '总记录数' })
  totalCount: number;

  @ApiProperty({ description: '成功数量' })
  successCount: number;

  @ApiProperty({ description: '失败数量' })
  failedCount: number;

  @ApiProperty({ description: '跳过数量' })
  skippedCount: number;

  @ApiProperty({ description: '错误详情' })
  errorDetails: Array<{
    rowIndex: number;
    employeeNo?: string;
    name?: string;
    phone?: string;
    errors: string[];
  }>;

  @ApiProperty({ description: '状态' })
  status: string;
}

export class ImportTemplateDto {
  @ApiProperty({ description: '模板类型', enum: ['excel', 'csv'], default: 'excel' })
  @IsEnum(['excel', 'csv'])
  format: 'excel' | 'csv' = 'excel';
}
