import {
  IsEmail,
  IsString,
  IsNotEmpty,
  MinLength,
  IsEnum,
  IsOptional,
  IsUUID,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserRole } from '../interfaces/jwt-payload.interface';

export class RegisterDto {
  @ApiProperty({
    description: '用户姓名',
    example: '张三',
  })
  @IsString({ message: '姓名必须是字符串' })
  @IsNotEmpty({ message: '姓名不能为空' })
  name: string;

  @ApiProperty({
    description: '用户邮箱',
    example: 'user@example.com',
  })
  @IsEmail({}, { message: '请输入有效的邮箱地址' })
  @IsNotEmpty({ message: '邮箱不能为空' })
  email: string;

  @ApiProperty({
    description: '用户密码',
    example: 'password123',
    minLength: 6,
  })
  @IsString({ message: '密码必须是字符串' })
  @MinLength(6, { message: '密码长度至少为6位' })
  @IsNotEmpty({ message: '密码不能为空' })
  password: string;

  @ApiProperty({
    description: '用户角色',
    enum: UserRole,
    example: UserRole.EMPLOYEE,
  })
  @IsEnum(UserRole, { message: '角色必须是 admin、employee 或 supplier' })
  @IsNotEmpty({ message: '角色不能为空' })
  role: UserRole;

  @ApiPropertyOptional({
    description: '联系电话',
    example: '13800138000',
  })
  @IsString({ message: '电话必须是字符串' })
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({
    description: '企业ID（员工角色必填）',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  @IsUUID('4', { message: '企业ID必须是有效的UUID' })
  @IsOptional()
  enterpriseId?: string;

  @ApiPropertyOptional({
    description: '供应商ID（供应商角色必填）',
    example: '550e8400-e29b-41d4-a716-446655440001',
  })
  @IsUUID('4', { message: '供应商ID必须是有效的UUID' })
  @IsOptional()
  supplierId?: string;
}
