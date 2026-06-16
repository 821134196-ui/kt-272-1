import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class ApproveDto {
  @ApiProperty({ description: '审批记录ID' })
  @IsUUID()
  @IsNotEmpty()
  recordId: string;

  @ApiProperty({ description: '审批人ID' })
  @IsUUID()
  @IsNotEmpty()
  approverId: string;

  @ApiProperty({ description: '审批人姓名' })
  @IsString()
  @IsNotEmpty()
  approverName: string;

  @ApiProperty({ description: '审批意见', required: false })
  @IsString()
  @IsOptional()
  comment?: string;
}

export class RejectDto {
  @ApiProperty({ description: '审批记录ID' })
  @IsUUID()
  @IsNotEmpty()
  recordId: string;

  @ApiProperty({ description: '审批人ID' })
  @IsUUID()
  @IsNotEmpty()
  approverId: string;

  @ApiProperty({ description: '审批人姓名' })
  @IsString()
  @IsNotEmpty()
  approverName: string;

  @ApiProperty({ description: '驳回原因' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}

export class CancelApprovalDto {
  @ApiProperty({ description: '审批记录ID' })
  @IsUUID()
  @IsNotEmpty()
  recordId: string;

  @ApiProperty({ description: '操作人ID' })
  @IsUUID()
  @IsNotEmpty()
  operatorId: string;

  @ApiProperty({ description: '操作人姓名' })
  @IsString()
  @IsNotEmpty()
  operatorName: string;

  @ApiProperty({ description: '取消原因' })
  @IsString()
  @IsNotEmpty()
  reason: string;
}
