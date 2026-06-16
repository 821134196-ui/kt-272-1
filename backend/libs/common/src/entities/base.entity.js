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
exports.BaseEntityWithTenant = exports.BaseEntity = void 0;
const typeorm_1 = require("typeorm");
const swagger_1 = require("@nestjs/swagger");
class BaseEntity {
}
exports.BaseEntity = BaseEntity;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '主键ID' }),
    (0, typeorm_1.PrimaryGeneratedColumn)('uuid'),
    __metadata("design:type", String)
], BaseEntity.prototype, "id", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '创建时间' }),
    (0, typeorm_1.CreateDateColumn)({ type: 'timestamp', name: 'created_at' }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", Date)
], BaseEntity.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '更新时间' }),
    (0, typeorm_1.UpdateDateColumn)({ type: 'timestamp', name: 'updated_at' }),
    __metadata("design:type", Date)
], BaseEntity.prototype, "updatedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '删除时间' }),
    (0, typeorm_1.DeleteDateColumn)({ type: 'timestamp', name: 'deleted_at', nullable: true }),
    __metadata("design:type", Date)
], BaseEntity.prototype, "deletedAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '创建人ID' }),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'created_by', nullable: true }),
    __metadata("design:type", String)
], BaseEntity.prototype, "createdBy", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '更新人ID' }),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'updated_by', nullable: true }),
    __metadata("design:type", String)
], BaseEntity.prototype, "updatedBy", void 0);
class BaseEntityWithTenant extends BaseEntity {
}
exports.BaseEntityWithTenant = BaseEntityWithTenant;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '租户ID' }),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'tenant_id', nullable: true }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], BaseEntityWithTenant.prototype, "tenantId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '企业ID' }),
    (0, typeorm_1.Column)({ type: 'uuid', name: 'enterprise_id', nullable: true }),
    (0, typeorm_1.Index)(),
    __metadata("design:type", String)
], BaseEntityWithTenant.prototype, "enterpriseId", void 0);
//# sourceMappingURL=base.entity.js.map