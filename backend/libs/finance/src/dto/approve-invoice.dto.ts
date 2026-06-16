import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsBoolean } from 'class-validator';

export class ApproveInvoiceDto {
  @ApiProperty({ description: '是否批准' })
  @IsNotEmpty()
  @IsBoolean()
  approved: boolean;

  @ApiProperty({ description: '审批意见', required: false })
  @IsOptional()
  @IsString()
  remark?: string;
}
