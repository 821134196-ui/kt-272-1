import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  IsUUID,
  IsDateString,
} from 'class-validator';

export class CreateBatchDto {
  @ApiProperty({ description: '批次名称', required: false })
  @IsString()
  @IsOptional()
  batchName?: string;

  @ApiProperty({ description: '计划发货日期', required: false })
  @IsDateString()
  @IsOptional()
  plannedShipDate?: string;

  @ApiProperty({ description: '预计送达日期', required: false })
  @IsDateString()
  @IsOptional()
  estimatedDeliveryDate?: string;

  @ApiProperty({ description: '发货仓库', required: false })
  @IsString()
  @IsOptional()
  warehouse?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsString()
  @IsOptional()
  remark?: string;

  @ApiProperty({ description: '订单项ID列表', type: [String] })
  @IsArray()
  @IsUUID('4', { each: true })
  itemIds: string[];
}

export class ShipBatchDto {
  @ApiProperty({ description: '物流单号' })
  @IsString()
  @IsNotEmpty()
  trackingNo: string;

  @ApiProperty({ description: '物流公司' })
  @IsString()
  @IsNotEmpty()
  logisticsCompany: string;
}

export class RejectOrderDto {
  @ApiProperty({ description: '驳回原因' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class CancelOrderDto {
  @ApiProperty({ description: '取消原因' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
