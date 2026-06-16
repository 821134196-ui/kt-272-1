import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, IsUUID, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { AfterSalesType, AfterSalesStatus } from '../enums';
import { PaginationDto } from '@giftbox/common';

export class AfterSalesQueryDto extends PaginationDto {
  @ApiProperty({ description: '企业ID', required: false })
  @IsOptional()
  @IsUUID()
  enterpriseId?: string;

  @ApiProperty({ description: '员工ID', required: false })
  @IsOptional()
  @IsUUID()
  employeeId?: string;

  @ApiProperty({ description: '售后类型', enum: AfterSalesType, required: false })
  @IsOptional()
  @IsEnum(AfterSalesType)
  type?: AfterSalesType;

  @ApiProperty({ description: '售后状态', enum: AfterSalesStatus, required: false })
  @IsOptional()
  @IsEnum(AfterSalesStatus)
  status?: AfterSalesStatus;

  @ApiProperty({ description: '开始日期（YYYY-MM-DD）', required: false })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiProperty({ description: '结束日期（YYYY-MM-DD）', required: false })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({ description: '关键词搜索（售后单号/订单号/员工姓名）', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}

export class SignOffQueryDto extends PaginationDto {
  @ApiProperty({ description: '企业ID', required: false })
  @IsOptional()
  @IsUUID()
  enterpriseId?: string;

  @ApiProperty({ description: '员工ID', required: false })
  @IsOptional()
  @IsUUID()
  employeeId?: string;

  @ApiProperty({ description: '发货单ID', required: false })
  @IsOptional()
  @IsUUID()
  shipmentId?: string;

  @ApiProperty({ description: '运单号', required: false })
  @IsOptional()
  @IsString()
  trackingNumber?: string;

  @ApiProperty({ description: '关键词搜索', required: false })
  @IsOptional()
  @IsString()
  keyword?: string;
}
