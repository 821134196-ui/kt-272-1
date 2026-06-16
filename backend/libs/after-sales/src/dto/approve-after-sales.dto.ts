import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional } from 'class-validator';

export class ApproveAfterSalesDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '审批人ID' })
  @IsUUID()
  approverId: string;

  @ApiProperty({ description: '审批人姓名' })
  @IsString()
  approverName: string;

  @ApiProperty({ description: '审批意见', required: false })
  @IsOptional()
  @IsString()
  approvalComment?: string;
}

export class RejectAfterSalesDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '审批人ID' })
  @IsUUID()
  approverId: string;

  @ApiProperty({ description: '审批人姓名' })
  @IsString()
  approverName: string;

  @ApiProperty({ description: '驳回原因' })
  @IsString()
  rejectReason: string;
}

export class CloseAfterSalesDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '关闭原因' })
  @IsString()
  closeReason: string;

  @ApiProperty({ description: '操作人ID' })
  @IsUUID()
  operatorId: string;

  @ApiProperty({ description: '操作人姓名' })
  @IsString()
  operatorName: string;
}
