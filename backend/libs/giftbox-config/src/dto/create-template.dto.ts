import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsNumber, IsOptional, IsBoolean, IsUrl, Min, IsDateString, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';
import { TemplateStatus } from '../entities/giftbox-template.entity';
import { CreateItemDto } from './create-item.dto';
import { CreateRuleDto } from './create-rule.dto';

export class CreateTemplateDto {
  @ApiProperty({ description: '模板名称' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ description: '模板描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '模板状态', enum: TemplateStatus, default: TemplateStatus.DRAFT })
  @IsEnum(TemplateStatus)
  @IsOptional()
  status?: TemplateStatus;

  @ApiProperty({ description: '基础价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  basePrice: number;

  @ApiPropertyOptional({ description: '最低价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minPrice?: number;

  @ApiPropertyOptional({ description: '最高价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPrice?: number;

  @ApiPropertyOptional({ description: '预算上限（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  budgetLimit?: number;

  @ApiPropertyOptional({ description: '封面图片URL' })
  @IsUrl()
  @IsOptional()
  coverImageUrl?: string;

  @ApiPropertyOptional({ description: '是否支持企业LOGO定制', default: false })
  @IsBoolean()
  @IsOptional()
  supportLogoCustomization?: boolean;

  @ApiPropertyOptional({ description: 'LOGO定制价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  logoCustomizationPrice?: number;

  @ApiPropertyOptional({ description: '是否支持贺卡定制', default: false })
  @IsBoolean()
  @IsOptional()
  supportCardCustomization?: boolean;

  @ApiPropertyOptional({ description: '贺卡定制价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  cardCustomizationPrice?: number;

  @ApiPropertyOptional({ description: '适用节日' })
  @IsString()
  @IsOptional()
  applicableFestival?: string;

  @ApiPropertyOptional({ description: '生效开始时间' })
  @IsDateString()
  @IsOptional()
  validFrom?: string;

  @ApiPropertyOptional({ description: '生效结束时间' })
  @IsDateString()
  @IsOptional()
  validTo?: string;

  @ApiPropertyOptional({ description: '内容物列表', type: [CreateItemDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateItemDto)
  @IsOptional()
  items?: CreateItemDto[];

  @ApiPropertyOptional({ description: '搭配规则列表', type: [CreateRuleDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateRuleDto)
  @IsOptional()
  rules?: CreateRuleDto[];
}

export class UpdateTemplateDto {
  @ApiPropertyOptional({ description: '模板名称' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '模板描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '模板状态', enum: TemplateStatus })
  @IsEnum(TemplateStatus)
  @IsOptional()
  status?: TemplateStatus;

  @ApiPropertyOptional({ description: '基础价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  basePrice?: number;

  @ApiPropertyOptional({ description: '最低价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  minPrice?: number;

  @ApiPropertyOptional({ description: '最高价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  maxPrice?: number;

  @ApiPropertyOptional({ description: '预算上限（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  budgetLimit?: number;

  @ApiPropertyOptional({ description: '封面图片URL' })
  @IsUrl()
  @IsOptional()
  coverImageUrl?: string;

  @ApiPropertyOptional({ description: '是否支持企业LOGO定制' })
  @IsBoolean()
  @IsOptional()
  supportLogoCustomization?: boolean;

  @ApiPropertyOptional({ description: 'LOGO定制价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  logoCustomizationPrice?: number;

  @ApiPropertyOptional({ description: '是否支持贺卡定制' })
  @IsBoolean()
  @IsOptional()
  supportCardCustomization?: boolean;

  @ApiPropertyOptional({ description: '贺卡定制价格（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  cardCustomizationPrice?: number;

  @ApiPropertyOptional({ description: '适用节日' })
  @IsString()
  @IsOptional()
  applicableFestival?: string;

  @ApiPropertyOptional({ description: '生效开始时间' })
  @IsDateString()
  @IsOptional()
  validFrom?: string;

  @ApiPropertyOptional({ description: '生效结束时间' })
  @IsDateString()
  @IsOptional()
  validTo?: string;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
