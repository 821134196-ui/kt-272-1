import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CostAllocationStatus } from '../enums';
import { CostAllocationMethod, Department } from '../config/finance.config';
import { DepartmentAllocationDto } from './create-cost-allocation.dto';

export class UpdateCostAllocationDto {
  @ApiProperty({ description: '分摊状态', required: false })
  @IsOptional()
  @IsEnum(CostAllocationStatus)
  status?: CostAllocationStatus;

  @ApiProperty({ description: '分摊名称', required: false })
  @IsOptional()
  @IsString()
  allocationName?: string;

  @ApiProperty({ description: '分摊方式', required: false })
  @IsOptional()
  @IsEnum(CostAllocationMethod)
  allocationMethod?: CostAllocationMethod;

  @ApiProperty({ description: '分摊总金额', required: false })
  @IsOptional()
  @IsNumber()
  totalAmount?: number;

  @ApiProperty({ description: '分摊周期', required: false })
  @IsOptional()
  @IsString()
  allocationPeriod?: string;

  @ApiProperty({ description: '分摊说明', required: false })
  @IsOptional()
  @IsString()
  allocationDescription?: string;

  @ApiProperty({ description: '部门分摊配置', required: false, type: [DepartmentAllocationDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DepartmentAllocationDto)
  departmentAllocations?: DepartmentAllocationDto[];

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
