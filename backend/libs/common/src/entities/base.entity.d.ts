export declare abstract class BaseEntity {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
    createdBy?: string;
    updatedBy?: string;
}
export declare abstract class BaseEntityWithTenant extends BaseEntity {
    tenantId?: string;
    enterpriseId?: string;
}
