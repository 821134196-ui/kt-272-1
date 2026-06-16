import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsUUID } from 'class-validator';
import { PaginationDto } from '@giftbox/common';
import { CostAllocationStatus } from '../enums';
import { CostAllocationMethod, Department } from '../config/finance.config';

export class CostAllocationQueryDto extends PaginationDto {
  @ApiProperty({ description: '分摊编号', required: false })
  @IsOptional()
  @IsString()
  allocationNo?: string;

  @ApiProperty({ description: '分摊状态', required: false })
  @IsOptional()
  @IsEnum(CostAllocationStatus)
  status?: CostAllocationStatus;

  @ApiProperty({ description: '分摊方式', required: false })
  @IsOptional()
  @IsEnum(CostAllocationMethod)
  allocationMethod?: CostAllocationMethod;

  @ApiProperty({ description: '关联发票ID', required: false })
  @IsOptional()
  @IsUUID()
  invoiceId?: string;

  @ApiProperty({ description: '分摊名称', required: false })
  @IsOptional()
  @IsString()
  allocationName?: string;

  @ApiProperty({ description: '分摊周期', required: false })
  @IsOptional()
  @IsString()
  allocationPeriod?: string;

  @ApiProperty({ description: '部门', required: false })
  @IsOptional()
  @IsEnum(Department)
  department?: Department;

  @ApiProperty({ description: '开始日期', required: false })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ description: '结束日期', required: false })
  @IsOptional()
  @IsString()
  endDate?: string;
}
