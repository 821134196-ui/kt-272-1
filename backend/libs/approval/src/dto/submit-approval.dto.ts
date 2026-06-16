import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
  IsNumber,
  IsObject,
} from 'class-validator';

export class SubmitApprovalDto {
  @ApiProperty({ description: '审批流程类型' })
  @IsString()
  @IsNotEmpty()
  flowType: string;

  @ApiProperty({ description: '业务ID' })
  @IsUUID()
  @IsNotEmpty()
  businessId: string;

  @ApiProperty({ description: '审批标题' })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ description: '审批描述', required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ description: '审批金额', required: false })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsOptional()
  amount?: number;

  @ApiProperty({ description: '申请人ID' })
  @IsUUID()
  @IsNotEmpty()
  applicantId: string;

  @ApiProperty({ description: '申请人姓名' })
  @IsString()
  @IsNotEmpty()
  applicantName: string;

  @ApiProperty({ description: '申请人部门', required: false })
  @IsString()
  @IsOptional()
  applicantDepartment?: string;

  @ApiProperty({ description: '企业ID', required: false })
  @IsUUID()
  @IsOptional()
  enterpriseId?: string;

  @ApiProperty({ description: '租户ID', required: false })
  @IsUUID()
  @IsOptional()
  tenantId?: string;

  @ApiProperty({ description: '扩展数据', required: false, type: 'object' })
  @IsObject()
  @IsOptional()
  extraData?: Record<string, any>;
}
