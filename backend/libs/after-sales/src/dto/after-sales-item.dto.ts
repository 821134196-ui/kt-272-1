import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsArray, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class AfterSalesItemDto {
  @ApiProperty({ description: '礼盒项ID' })
  @IsString()
  giftboxItemId: string;

  @ApiProperty({ description: '商品名称' })
  @IsString()
  productName: string;

  @ApiProperty({ description: '商品SKU', required: false })
  @IsOptional()
  @IsString()
  sku?: string;

  @ApiProperty({ description: '商品图片', required: false })
  @IsOptional()
  @IsString()
  productImage?: string;

  @ApiProperty({ description: '数量', minimum: 1 })
  @IsNumber()
  @Min(1)
  @Type(() => Number)
  quantity: number;

  @ApiProperty({ description: '单价（元）' })
  @IsNumber()
  @Type(() => Number)
  unitPrice: number;

  @ApiProperty({ description: '问题描述', required: false })
  @IsOptional()
  @IsString()
  problemDescription?: string;

  @ApiProperty({ description: '问题照片URL列表', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  problemPhotos?: string[];
}
