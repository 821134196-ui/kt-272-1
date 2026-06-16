import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class ReissueShipmentDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '新发货单ID' })
  @IsUUID()
  newShipmentId: string;

  @ApiProperty({ description: '新运单号' })
  @IsString()
  newTrackingNumber: string;

  @ApiProperty({ description: '操作人ID' })
  @IsUUID()
  operatorId: string;

  @ApiProperty({ description: '操作人姓名' })
  @IsString()
  operatorName: string;
}
