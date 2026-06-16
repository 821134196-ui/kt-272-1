import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEnum,
  IsOptional,
  IsArray,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { AfterSalesType } from '../enums';
import { AfterSalesItemDto } from './after-sales-item.dto';

export class CreateAfterSalesDto {
  @ApiProperty({ description: '订单ID' })
  @IsUUID()
  orderId: string;

  @ApiProperty({ description: '订单编号' })
  @IsString()
  orderNo: string;

  @ApiProperty({ description: '发货单ID' })
  @IsUUID()
  shipmentId: string;

  @ApiProperty({ description: '员工ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: '员工姓名' })
  @IsString()
  employeeName: string;

  @ApiProperty({ description: '售后类型', enum: AfterSalesType })
  @IsEnum(AfterSalesType)
  type: AfterSalesType;

  @ApiProperty({ description: '问题描述' })
  @IsString()
  problemDescription: string;

  @ApiProperty({ description: '凭证照片URL列表', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  evidencePhotos?: string[];

  @ApiProperty({ description: '售后明细列表', type: [AfterSalesItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AfterSalesItemDto)
  items: AfterSalesItemDto[];

  @ApiProperty({ description: '关联签收记录ID', required: false })
  @IsOptional()
  @IsUUID()
  signOffId?: string;
}
