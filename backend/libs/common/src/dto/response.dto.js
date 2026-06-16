"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const enums_1 = require("../enums");
class ResponseDto {
    constructor(code, message, data) {
        this.code = code;
        this.message = message;
        this.data = data;
        this.timestamp = Date.now();
    }
    static success(data, message = '操作成功') {
        return new ResponseDto(enums_1.ResponseCode.SUCCESS, message, data);
    }
    static error(message, code = enums_1.ResponseCode.BAD_REQUEST) {
        return new ResponseDto(code, message);
    }
    static unauthorized(message = '未授权') {
        return new ResponseDto(enums_1.ResponseCode.UNAUTHORIZED, message);
    }
    static forbidden(message = '权限不足') {
        return new ResponseDto(enums_1.ResponseCode.FORBIDDEN, message);
    }
    static notFound(message = '资源不存在') {
        return new ResponseDto(enums_1.ResponseCode.NOT_FOUND, message);
    }
    static internalError(message = '服务器内部错误') {
        return new ResponseDto(enums_1.ResponseCode.INTERNAL_SERVER_ERROR, message);
    }
}
exports.ResponseDto = ResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '响应码', example: 200 }),
    __metadata("design:type", Number)
], ResponseDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '响应消息', example: '操作成功' }),
    __metadata("design:type", String)
], ResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '响应数据' }),
    __metadata("design:type", Object)
], ResponseDto.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '时间戳' }),
    __metadata("design:type", Number)
], ResponseDto.prototype, "timestamp", void 0);
//# sourceMappingURL=response.dto.js.map