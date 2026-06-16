import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { InvoiceStatus } from '../enums';
import { InvoiceType, Department } from '../config/finance.config';
import { InvoiceItemDto } from './create-invoice.dto';

export class UpdateInvoiceDto {
  @ApiProperty({ description: '发票类型', required: false })
  @IsOptional()
  @IsEnum(InvoiceType)
  invoiceType?: InvoiceType;

  @ApiProperty({ description: '发票状态', required: false })
  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;

  @ApiProperty({ description: '开票金额（不含税）', required: false })
  @IsOptional()
  @IsNumber()
  amountExcludingTax?: number;

  @ApiProperty({ description: '税率', required: false })
  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @ApiProperty({ description: '开票抬头', required: false })
  @IsOptional()
  @IsString()
  invoiceTitle?: string;

  @ApiProperty({ description: '纳税人识别号', required: false })
  @IsOptional()
  @IsString()
  taxpayerId?: string;

  @ApiProperty({ description: '开户银行', required: false })
  @IsOptional()
  @IsString()
  bankName?: string;

  @ApiProperty({ description: '银行账号', required: false })
  @IsOptional()
  @IsString()
  bankAccount?: string;

  @ApiProperty({ description: '联系电话', required: false })
  @IsOptional()
  @IsString()
  contactPhone?: string;

  @ApiProperty({ description: '联系地址', required: false })
  @IsOptional()
  @IsString()
  contactAddress?: string;

  @ApiProperty({ description: '开票明细', required: false, type: [InvoiceItemDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  invoiceItems?: InvoiceItemDto[];

  @ApiProperty({ description: '发票号码', required: false })
  @IsOptional()
  @IsString()
  invoiceNumber?: string;

  @ApiProperty({ description: '发票代码', required: false })
  @IsOptional()
  @IsString()
  invoiceCode?: string;

  @ApiProperty({ description: '付款方式', required: false })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiProperty({ description: '付款凭证号', required: false })
  @IsOptional()
  @IsString()
  paymentVoucherNo?: string;

  @ApiProperty({ description: '归属部门', required: false })
  @IsOptional()
  @IsEnum(Department)
  department?: Department;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
