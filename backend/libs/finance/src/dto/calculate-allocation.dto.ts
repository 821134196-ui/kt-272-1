import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsObject } from 'class-validator';
import { Department } from '../config/finance.config';

export class CalculateAllocationDto {
  @ApiProperty({ description: '部门人头数（按人头分摊时）', required: false })
  @IsOptional()
  @IsObject()
  departmentHeadcounts?: Record<Department, number>;

  @ApiProperty({ description: '自定义分摊比例（自定义分摊时）', required: false })
  @IsOptional()
  @IsObject()
  customRatios?: Record<Department, number>;

  @ApiProperty({ description: '计算精度', required: false, default: 2 })
  @IsOptional()
  precision?: number;
}
