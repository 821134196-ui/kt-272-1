import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsNumber, IsUUID, Min } from 'class-validator';
import { QuotaLevel } from '../entities/employee.entity';
import { GiftboxSelection } from '../interfaces/import-result.interface';

export class SetDepartmentQuotaDto {
  @ApiProperty({ description: '部门名称' })
  @IsString()
  department: string;

  @ApiProperty({ description: '部门额度（元）' })
  @IsNumber()
  @Min(0)
  quota: number;

  @ApiPropertyOptional({ description: '是否同时更新该部门所有员工' })
  @IsOptional()
  updateEmployees?: boolean = true;
}

export class SetPositionQuotaDto {
  @ApiProperty({ description: '职位名称' })
  @IsString()
  position: string;

  @ApiProperty({ description: '职位额度（元）' })
  @IsNumber()
  @Min(0)
  quota: number;

  @ApiPropertyOptional({ description: '是否同时更新该职位所有员工' })
  @IsOptional()
  updateEmployees?: boolean = true;
}

export class SetPersonalQuotaDto {
  @ApiProperty({ description: '员工ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: '个人额度（元）' })
  @IsNumber()
  @Min(0)
  quota: number;
}

export class BatchSetQuotaDto {
  @ApiProperty({ description: '额度级别', enum: QuotaLevel })
  @IsEnum(QuotaLevel)
  level: QuotaLevel;

  @ApiPropertyOptional({ description: '部门名称（部门级别时必填）' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ description: '职位名称（职位级别时必填）' })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiPropertyOptional({ description: '员工ID列表（个人级别时必填' })
  @IsOptional()
  employeeIds?: string[];

  @ApiProperty({ description: '额度值（元）' })
  @IsNumber()
  @Min(0)
  quota: number;
}

export class PreviewGiftboxOrderDto {
  @ApiProperty({ description: '员工ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: '礼盒内容选择' })
  selections: GiftboxSelection[];
}

export class SubmitGiftboxOrderDto {
  @ApiProperty({ description: '员工ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: '地址ID' })
  @IsUUID()
  addressId: string;

  @ApiProperty({ description: '礼盒内容选择' })
  selections: GiftboxSelection[];

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class QuotaUsageDto {
  @ApiProperty({ description: '员工ID' })
  employeeId: string;

  @ApiProperty({ description: '员工姓名' })
  employeeName: string;

  @ApiProperty({ description: '部门' })
  department: string;

  @ApiProperty({ description: '职位' })
  position: string;

  @ApiProperty({ description: '有效额度' })
  effectiveQuota: number;

  @ApiProperty({ description: '已使用额度' })
  usedQuota: number;

  @ApiProperty({ description: '剩余额度' })
  remainingQuota: number;

  @ApiProperty({ description: '额度来源级别', enum: QuotaLevel })
  quotaLevel: QuotaLevel;
}
