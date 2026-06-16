import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsOptional, IsEnum, IsDate, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { PaymentMethod } from '../enums';

export class StatementDetailDto {
  @ApiProperty({ description: '日期' })
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  date: Date;

  @ApiProperty({ description: '描述' })
  @IsNotEmpty()
  @IsString()
  description: string;

  @ApiProperty({ description: '金额' })
  @IsNotEmpty()
  @Type(() => Number)
  amount: number;

  @ApiProperty({ description: '支付方式', required: false })
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @ApiProperty({ description: '交易流水号', required: false })
  @IsOptional()
  @IsString()
  transactionNo?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateReconciliationDto {
  @ApiProperty({ description: '对账周期开始日期' })
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  periodStart: Date;

  @ApiProperty({ description: '对账周期结束日期' })
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  periodEnd: Date;

  @ApiProperty({ description: '对账类型', default: 'MONTHLY' })
  @IsOptional()
  @IsEnum(['MONTHLY', 'QUARTERLY', 'YEARLY', 'CUSTOM'])
  reconciliationType?: 'MONTHLY' | 'QUARTERLY' | 'YEARLY' | 'CUSTOM';

  @ApiProperty({ description: '关联供应商ID', required: false })
  @IsOptional()
  @IsString()
  supplierId?: string;

  @ApiProperty({ description: '关联供应商名称', required: false })
  @IsOptional()
  @IsString()
  supplierName?: string;

  @ApiProperty({ description: '对账单金额', required: false, default: 0 })
  @IsOptional()
  @Type(() => Number)
  statementAmount?: number;

  @ApiProperty({ description: '对账单明细', required: false, type: [StatementDetailDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StatementDetailDto)
  statementDetails?: StatementDetailDto[];

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
