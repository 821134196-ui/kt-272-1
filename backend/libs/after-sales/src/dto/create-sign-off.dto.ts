import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum, IsOptional, IsArray, IsUUID } from 'class-validator';
import { SignOffStatus, DamageSeverity } from '../enums';

export class CreateSignOffDto {
  @ApiProperty({ description: '发货单ID' })
  @IsUUID()
  shipmentId: string;

  @ApiProperty({ description: '运单号' })
  @IsString()
  trackingNumber: string;

  @ApiProperty({ description: '员工ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: '员工姓名' })
  @IsString()
  employeeName: string;

  @ApiProperty({ description: '签收状态', enum: SignOffStatus })
  @IsEnum(SignOffStatus)
  signOffStatus: SignOffStatus;

  @ApiProperty({ description: '签收备注', required: false })
  @IsOptional()
  @IsString()
  remark?: string;

  @ApiProperty({ description: '破损程度', enum: DamageSeverity, required: false })
  @IsOptional()
  @IsEnum(DamageSeverity)
  damageSeverity?: DamageSeverity;

  @ApiProperty({ description: '破损描述', required: false })
  @IsOptional()
  @IsString()
  damageDescription?: string;

  @ApiProperty({ description: '破损照片URL列表', type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  damagePhotos?: string[];

  @ApiProperty({ description: '拒收原因', required: false })
  @IsOptional()
  @IsString()
  rejectReason?: string;
}
