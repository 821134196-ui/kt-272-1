import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsEnum, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ReconciliationStatus } from '../enums';
import { StatementDetailDto } from './create-reconciliation.dto';

export class UpdateReconciliationDto {
  @ApiProperty({ description: '对账状态', required: false })
  @IsOptional()
  @IsEnum(ReconciliationStatus)
  status?: ReconciliationStatus;

  @ApiProperty({ description: '对账单金额', required: false })
  @IsOptional()
  @Type(() => Number)
  statementAmount?: number;

  @ApiProperty({ description: '对账单明细', required: false, type: [StatementDetailDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StatementDetailDto)
  statementDetails?: StatementDetailDto[];

  @ApiProperty({ description: '争议说明', required: false })
  @IsOptional()
  @IsString()
  disputeNote?: string;

  @ApiProperty({ description: '解决说明', required: false })
  @IsOptional()
  @IsString()
  resolutionNote?: string;

  @ApiProperty({ description: '备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
