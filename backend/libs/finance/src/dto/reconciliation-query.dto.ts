import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsUUID } from 'class-validator';
import { PaginationDto } from '@giftbox/common';
import { ReconciliationStatus } from '../enums';

export class ReconciliationQueryDto extends PaginationDto {
  @ApiProperty({ description: '对账编号', required: false })
  @IsOptional()
  @IsString()
  reconciliationNo?: string;

  @ApiProperty({ description: '对账状态', required: false })
  @IsOptional()
  @IsEnum(ReconciliationStatus)
  status?: ReconciliationStatus;

  @ApiProperty({ description: '对账类型', required: false })
  @IsOptional()
  @IsEnum(['MONTHLY', 'QUARTERLY', 'YEARLY', 'CUSTOM'])
  reconciliationType?: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'CUSTOM';

  @ApiProperty({ description: '关联供应商ID', required: false })
  @IsOptional()
  @IsUUID()
  supplierId?: string;

  @ApiProperty({ description: '关联供应商名称', required: false })
  @IsOptional()
  @IsString()
  supplierName?: string;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsString()
  endDate?: string;
}
