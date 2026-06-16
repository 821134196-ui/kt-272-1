import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsEnum, IsArray, IsNumber, IsOptional, IsBoolean, ArrayNotEmpty, IsUUID } from 'class-validator';
import { RuleType } from '../entities/combination-rule.entity';

export class CreateRuleDto {
  @ApiProperty({ description: '规则名称' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: '规则类型', enum: RuleType })
  @IsEnum(RuleType)
  @IsNotEmpty()
  ruleType: RuleType;

  @ApiPropertyOptional({ description: '规则描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '关联的内容物ID列表', type: [String] })
  @IsArray()
  @ArrayNotEmpty()
  @IsUUID('all', { each: true })
  itemIds: string[];

  @ApiPropertyOptional({ description: '最小选择数量（必选组使用）', minimum: 0 })
  @IsNumber()
  @IsOptional()
  minSelect?: number;

  @ApiPropertyOptional({ description: '最大选择数量（可选组使用）', minimum: 0 })
  @IsNumber()
  @IsOptional()
  maxSelect?: number;

  @ApiPropertyOptional({ description: '排序权重', default: 0 })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;
}

export class UpdateRuleDto {
  @ApiPropertyOptional({ description: '规则名称' })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({ description: '规则类型', enum: RuleType })
  @IsEnum(RuleType)
  @IsOptional()
  ruleType?: RuleType;

  @ApiPropertyOptional({ description: '规则描述' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ description: '关联的内容物ID列表', type: [String] })
  @IsArray()
  @IsUUID('all', { each: true })
  @IsOptional()
  itemIds?: string[];

  @ApiPropertyOptional({ description: '最小选择数量', minimum: 0 })
  @IsNumber()
  @IsOptional()
  minSelect?: number;

  @ApiPropertyOptional({ description: '最大选择数量', minimum: 0 })
  @IsNumber()
  @IsOptional()
  maxSelect?: number;

  @ApiPropertyOptional({ description: '排序权重' })
  @IsNumber()
  @IsOptional()
  sortOrder?: number;

  @ApiPropertyOptional({ description: '是否启用' })
  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
