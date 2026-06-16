import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, IsBoolean, IsUrl, Min, Max } from 'class-validator';
import { ItemCategory } from '../entities/giftbox-item.entity';

export class CreateItemDto {
  @ApiProperty({ description: '内容物名称' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: '内容物描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '内容物分类', enum: ItemCategory })
  @IsEnum(ItemCategory)
  @IsNotEmpty()
  category: ItemCategory;

  @ApiProperty({ description: '基础价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  basePrice: number;

  @ApiPropertyOptional({ description: '库存数量', minimum: 0, default: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  stock?: number;

  @ApiPropertyOptional({ description: '图片URL' })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ description: '是否为加价项', default: false })
  @IsBoolean()
  @IsOptional()
  isExtra?: boolean;

  @ApiPropertyOptional({ description: '加价金额（仅当isExtra为true时生效）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  extraPrice?: number;

  @ApiPropertyOptional({ description: '排序权重', default: 0 })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;
}

export class UpdateItemDto {
  @ApiPropertyOptional({ description: '内容物名称' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '内容物描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '内容物分类', enum: ItemCategory })
  @IsEnum(ItemCategory)
  @IsOptional()
  category?: ItemCategory;

  @ApiPropertyOptional({ description: '基础价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  basePrice?: number;

  @ApiPropertyOptional({ description: '库存数量', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  stock?: number;

  @ApiPropertyOptional({ description: '图片URL' })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ description: '是否为加价项' })
  @IsBoolean()
  @IsOptional()
  isExtra?: boolean;

  @ApiPropertyOptional({ description: '加价金额' })
  @IsNumber()
  @Min(0)
  @IsOptional()
  extraPrice?: number;

  @ApiPropertyOptional({ description: '排序权重' })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
