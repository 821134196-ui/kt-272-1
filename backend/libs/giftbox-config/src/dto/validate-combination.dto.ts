import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsUUID, IsArray, ValidateNested, IsNumber, IsOptional, IsBoolean, IsString, Min, ArrayNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class SelectedItemDto {
  @ApiProperty({ description: '内容物ID' })
  @IsUUID()
  itemId: string;

  @ApiProperty({ description: '选择数量', minimum: 1, default: 1 })
  @IsNumber()
  @Min(1)
  quantity: number;
}

export class CustomizationOptionsDto {
  @ApiPropertyOptional({ description: '是否包含企业LOGO定制', default: false })
  @IsBoolean()
  @IsOptional()
  includeLogo?: boolean;

  @ApiPropertyOptional({ description: '是否包含贺卡定制', default: false })
  @IsBoolean()
  @IsOptional()
  includeCard?: boolean;

  @ApiPropertyOptional({ description: '贺卡留言内容' })
  @IsString()
  @IsOptional()
  cardMessage?: string;
}

export class ValidateCombinationDto {
  @ApiProperty({ description: '模板ID' })
  @IsUUID()
  templateId: string;

  @ApiProperty({ description: '已选择的内容物列表', type: [SelectedItemDto] })
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => SelectedItemDto)
  selectedItems: SelectedItemDto[];

  @ApiPropertyOptional({ description: '定制选项', type: CustomizationOptionsDto })
  @ValidateNested()
  @Type(() => CustomizationOptionsDto)
  @IsOptional()
  customizationOptions?: CustomizationOptionsDto;

  @ApiPropertyOptional({ description: '预算约束（元），覆盖模板默认预算', minimum: 0 })
  @IsNumber()
  @Min(0)
  @IsOptional()
  budgetLimit?: number;
}
