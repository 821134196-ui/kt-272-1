import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ProcessRefundDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '退款金额（元）', minimum: 0 })
  @IsNumber()
  @Min(0)
  @Type(() => Number)
  refundAmount: number;

  @ApiProperty({ description: '操作人ID' })
  @IsUUID()
  operatorId: string;

  @ApiProperty({ description: '操作人姓名' })
  @IsString()
  operatorName: string;
}

export class CompleteRefundDto {
  @ApiProperty({ description: '售后申请ID' })
  @IsUUID()
  requestId: string;

  @ApiProperty({ description: '退款凭证号' })
  @IsString()
  refundTransactionNo: string;

  @ApiProperty({ description: '操作人ID' })
  @IsUUID()
  operatorId: string;

  @ApiProperty({ description: '操作人姓名' })
  @IsString()
  operatorName: string;
}
