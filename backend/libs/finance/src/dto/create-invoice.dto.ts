import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsOptional, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { InvoiceType, Department } from '../config/finance.config';

export class InvoiceItemDto {
  @ApiProperty({ description: '商品名称' })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({ description: '规格型号', required: false })
  @IsOptional()
  @IsString()
  specification?: string;

  @ApiProperty({ description: '单位', required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({ description: '数量' })
  @IsNotEmpty()
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: '单价' })
  @IsNotEmpty()
  @IsNumber()
  unitPrice: number;

  @ApiProperty({ description: '税率', required: false, default: 0.13 })
  @IsOptional()
  @IsNumber()
  taxRate?: number;
}

export class CreateInvoiceDto {
  @ApiProperty({ description: '发票类型' })
  @IsNotEmpty()
  @IsEnum(InvoiceType)
  invoiceType: InvoiceType;

  @ApiProperty({ description: '关联订单ID', required: false })
  @IsOptional()
  @IsString()
  orderId?: string;

  @ApiProperty({ description: '关联订单编号', required: false })
  @IsOptional()
  @IsString()
  orderNo?: string;

  @ApiProperty({ description: '开票金额（不含税）', required: false })
  @IsOptional()
  @IsNumber()
  amountExcludingTax?: number;

  @ApiProperty({ description: '税率', required: false, default: 0.13 })
  @IsOptional()
  @IsNumber()
  taxRate?: number;

  @ApiProperty({ description: '开票抬头' })
  @IsNotEmpty()
  @IsString()
  invoiceTitle: string;

  @ApiProperty({ description: '纳税人识别号' })
  @IsNotEmpty()
  @IsString()
  taxpayerId: string;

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

  @ApiProperty({ description: '归属部门', required: false })
  @IsOptional()
  @IsEnum(Department)
  department?: Department;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
