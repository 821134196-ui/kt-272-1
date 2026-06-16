import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsPhoneNumber, IsBoolean, IsNumber, IsUUID } from 'class-validator';
import { AddressType } from '../entities/employee-address.entity';

export class CreateAddressDto {
  @ApiProperty({ description: '员工ID' })
  @IsUUID()
  employeeId: string;

  @ApiProperty({ description: '收件人姓名' })
  @IsString()
  recipientName: string;

  @ApiProperty({ description: '收件人手机号' })
  @IsPhoneNumber('CN')
  recipientPhone: string;

  @ApiProperty({ description: '省份' })
  @IsString()
  province: string;

  @ApiProperty({ description: '城市' })
  @IsString()
  city: string;

  @ApiProperty({ description: '区县' })
  @IsString()
  district: string;

  @ApiProperty({ description: '详细地址' })
  @IsString()
  detailAddress: string;

  @ApiPropertyOptional({ description: '邮政编码' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: '地址类型', enum: AddressType, default: AddressType.HOME })
  @IsOptional()
  @IsEnum(AddressType)
  type?: AddressType = AddressType.HOME;

  @ApiPropertyOptional({ description: '是否为默认地址', default: false })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean = false;

  @ApiPropertyOptional({ description: '经度' })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional({ description: '纬度' })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ description: '标签' })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateAddressDto {
  @ApiPropertyOptional({ description: '收件人姓名' })
  @IsOptional()
  @IsString()
  recipientName?: string;

  @ApiPropertyOptional({ description: '收件人手机号' })
  @IsOptional()
  @IsPhoneNumber('CN')
  recipientPhone?: string;

  @ApiPropertyOptional({ description: '省份' })
  @IsOptional()
  @IsString()
  province?: string;

  @ApiPropertyOptional({ description: '城市' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: '区县' })
  @IsOptional()
  @IsString()
  district?: string;

  @ApiPropertyOptional({ description: '详细地址' })
  @IsOptional()
  @IsString()
  detailAddress?: string;

  @ApiPropertyOptional({ description: '邮政编码' })
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional({ description: '地址类型', enum: AddressType })
  @IsOptional()
  @IsEnum(AddressType)
  type?: AddressType;

  @ApiPropertyOptional({ description: '是否为默认地址' })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;

  @ApiPropertyOptional({ description: '经度' })
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiPropertyOptional({ description: '纬度' })
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional({ description: '标签' })
  @IsOptional()
  @IsString()
  tag?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class CreateEmployeeDto {
  @ApiProperty({ description: '员工工号' })
  @IsString()
  employeeNo: string;

  @ApiProperty({ description: '姓名' })
  @IsString()
  name: string;

  @ApiProperty({ description: '手机号' })
  @IsPhoneNumber('CN')
  phone: string;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ description: '部门' })
  @IsString()
  department: string;

  @ApiProperty({ description: '职位' })
  @IsString()
  position: string;

  @ApiPropertyOptional({ description: '入职日期' })
  @IsOptional()
  hireDate?: Date;

  @ApiPropertyOptional({ description: '个人额度' })
  @IsOptional()
  @IsNumber()
  personalQuota?: number;

  @ApiPropertyOptional({ description: '职位额度' })
  @IsOptional()
  @IsNumber()
  positionQuota?: number;

  @ApiPropertyOptional({ description: '部门额度' })
  @IsOptional()
  @IsNumber()
  departmentQuota?: number;

  @ApiPropertyOptional({ description: '关联用户ID' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}

export class UpdateEmployeeDto {
  @ApiPropertyOptional({ description: '员工工号' })
  @IsOptional()
  @IsString()
  employeeNo?: string;

  @ApiPropertyOptional({ description: '姓名' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: '手机号' })
  @IsOptional()
  @IsPhoneNumber('CN')
  phone?: string;

  @ApiPropertyOptional({ description: '邮箱' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ description: '部门' })
  @IsOptional()
  @IsString()
  department?: string;

  @ApiPropertyOptional({ description: '职位' })
  @IsOptional()
  @IsString()
  position?: string;

  @ApiPropertyOptional({ description: '入职日期' })
  @IsOptional()
  hireDate?: Date;

  @ApiPropertyOptional({ description: '个人额度' })
  @IsOptional()
  @IsNumber()
  personalQuota?: number;

  @ApiPropertyOptional({ description: '职位额度' })
  @IsOptional()
  @IsNumber()
  positionQuota?: number;

  @ApiPropertyOptional({ description: '部门额度' })
  @IsOptional()
  @IsNumber()
  departmentQuota?: number;

  @ApiPropertyOptional({ description: '关联用户ID' })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiPropertyOptional({ description: '备注' })
  @IsOptional()
  @IsString()
  remark?: string;
}
