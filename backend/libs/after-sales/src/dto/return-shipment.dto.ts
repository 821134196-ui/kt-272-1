import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, IsOptional } from 'class-validator';

export class CreateReturnShipmentDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '退货运单号' })
  @IsString()
  returnTrackingNumber: string;

  @ApiProperty({ description: '操作人ID' })
  @IsUUID()
  operatorId: string;

  @ApiProperty({ description: '操作人姓名' })
  @IsString()
  operatorName: string;
}

export class ReceiveReturnDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '验货备注', required: false })
  @IsOptional()
  @IsString()
  inspectionRemark?: string;

  @ApiProperty({ description: '操作人ID' })
  @IsUUID()
  operatorId: string;

  @ApiProperty({ description: '操作人姓名' })
  @IsString()
  operatorName: string;
}
