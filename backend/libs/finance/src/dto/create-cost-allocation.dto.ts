import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsOptional, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CostAllocationMethod, Department } from '../config/finance.config';

export class DepartmentAllocationDto {
  @ApiProperty({ description: '部门' })
  @IsNotEmpty()
  @IsEnum(Department)
  department: Department;

  @ApiProperty({ description: '部门名称' })
  @IsNotEmpty()
  @IsString()
  departmentName: string;

  @ApiProperty({ description: '分摊比例（按比例分摊时）', required: false })
  @IsOptional()
  @IsNumber()
  ratio?: number;

  @ApiProperty({ description: '自定义分摊比例（自定义分摊时）', required: false })
  @IsOptional()
  @IsNumber()
  customRatio?: number;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateCostAllocationDto {
  @ApiProperty({ description: '关联发票ID', required: false })
  @IsOptional()
  @IsString()
  invoiceId?: string;

  @ApiProperty({ description: '分摊名称' })
  @IsNotEmpty()
  @IsString()
  allocationName: string;

  @ApiProperty({ description: '分摊方式' })
  @IsNotEmpty()
  @IsEnum(CostAllocationMethod)
  allocationMethod: CostAllocationMethod;

  @ApiProperty({ description: '分摊总金额' })
  @IsNotEmpty()
  @IsNumber()
  totalAmount: number;

  @ApiProperty({ description: '分摊周期', required: false })
  @IsOptional()
  @IsString()
  allocationPeriod?: string;

  @ApiProperty({ description: '分摊说明', required: false })
  @IsOptional()
  @IsString()
  allocationDescription?: string;

  @ApiProperty({ description: '部门分摊配置', type: [DepartmentAllocationDto] })
  @IsNotEmpty()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DepartmentAllocationDto)
  departmentAllocations: DepartmentAllocationDto[];

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
