import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsArray,
  ValidateNested,
  IsUUID,
  IsNumber,
  Min,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class OrderItemDto {
  @ApiProperty({ description: '员工ID' })
  @IsUUID()
  @IsNotEmpty()
  employeeId: string;

  @ApiProperty({ description: '员工姓名' })
  @IsString()
  @IsNotEmpty()
  employeeName: string;

  @ApiProperty({ description: '员工部门', required: false })
  @IsString()
  @IsOptional()
  employeeDepartment?: string;

  @ApiProperty({ description: '礼盒模板ID', required: false })
  @IsUUID()
  @IsOptional()
  templateId?: string;

  @ApiProperty({ description: '礼盒模板名称', required: false })
  @IsString()
  @IsOptional()
  templateName?: string;

  @ApiProperty({ description: '商品ID列表', required: false, type: [String] })
  @IsArray()
  @IsOptional()
  itemIds?: string[];

  @ApiProperty({ description: '单价' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  unitPrice: number;

  @ApiProperty({ description: '数量' })
  @IsNumber()
  @Min(1)
  quantity: number;

  @ApiProperty({ description: '小计金额' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  subtotal: number;

  @ApiProperty({
    description: '收货地址',
    required: false,
    type: 'object',
    properties: {
      province: { type: 'string' },
      city: { type: 'string' },
      district: { type: 'string' },
      detail: { type: 'string' },
      zipCode: { type: 'string', nullable: true },
      receiverName: { type: 'string' },
      receiverPhone: { type: 'string' },
    },
  })
  @IsOptional()
  shippingAddress?: {
    province: string;
    city: string;
    district: string;
    detail: string;
    zipCode?: string;
    receiverName: string;
    receiverPhone: string;
  };
}

export class CreateOrderDto {
  @ApiProperty({ description: '企业ID' })
  @IsUUID()
  @IsNotEmpty()
  enterpriseId: string;

  @ApiProperty({ description: '订单名称' })
  @IsString()
  @IsNotEmpty()
  orderName: string;

  @ApiProperty({ description: '订单描述', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '订单来源', required: false })
  @IsString()
  @IsOptional()
  orderSource?: string;

  @ApiProperty({ description: '期望交付日期', required: false })
  @IsDateString()
  @IsOptional()
  expectedDeliveryDate?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsString()
  @IsOptional()
  remark?: string;

  @ApiProperty({ description: '订单明细', type: [OrderItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];

  @ApiProperty({ description: '租户ID', required: false })
  @IsUUID()
  @IsOptional()
  tenantId?: string;
}
