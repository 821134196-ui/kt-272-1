import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsUUID } from 'class-validator';
import { PaginationDto } from '@giftbox/common';
import { InvoiceStatus } from '../enums';
import { InvoiceType, Department } from '../config/finance.config';

export class InvoiceQueryDto extends PaginationDto {
  @ApiProperty({ description: '发票编号', required: false })
  @IsOptional()
  @IsString()
  invoiceNo?: string;

  @ApiProperty({ description: '发票类型', required: false })
  @IsOptional()
  @IsEnum(InvoiceType)
  invoiceType?: InvoiceType;

  @ApiProperty({ description: '发票状态', required: false })
  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;

  @ApiProperty({ description: '关联订单ID', required: false })
  @IsOptional()
  @IsUUID()
  orderId?: string;

  @ApiProperty({ description: '关联订单编号', required: false })
  @IsOptional()
  @IsString()
  orderNo?: string;

  @ApiProperty({ description: '开票抬头', required: false })
  @IsOptional()
  @IsString()
  invoiceTitle?: string;

  @ApiProperty({ description: '纳税人识别号', required: false })
  @IsOptional()
  @IsString()
  taxpayerId?: string;

  @ApiProperty({ description: '归属部门', required: false })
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
