import { ApiProperty } from '@nestjs/swagger';
import { ResponseCode } from '../enums';

export class ResponseDto<T = any> {
  @ApiProperty({ description: '响应码', example: 200 })
  code: number;

  @ApiProperty({ description: '响应消息', example: '操作成功' })
  message: string;

  @ApiProperty({ description: '响应数据' })
  data?: T;

  @ApiProperty({ description: '时间戳' })
  timestamp: number;

  private constructor(code: number, message: string, data?: T) {
    this.code = code;
    this.message = message;
    this.data = data;
    this.timestamp = Date.now();
  }

  static success<T>(data?: T, message: string = '操作成功'): ResponseDto<T> {
    return new ResponseDto<T>(ResponseCode.SUCCESS, message, data);
  }

  static error(message: string, code: number = ResponseCode.BAD_REQUEST): ResponseDto {
    return new ResponseDto(code, message);
  }

  static unauthorized(message: string = '未授权'): ResponseDto {
    return new ResponseDto(ResponseCode.UNAUTHORIZED, message);
  }

  static forbidden(message: string = '权限不足'): ResponseDto {
    return new ResponseDto(ResponseCode.FORBIDDEN, message);
  }

  static notFound(message: string = '资源不存在'): ResponseDto {
    return new ResponseDto(ResponseCode.NOT_FOUND, message);
  }

  static internalError(message: string = '服务器内部错误'): ResponseDto {
    return new ResponseDto(ResponseCode.INTERNAL_SERVER_ERROR, message);
  }
}
