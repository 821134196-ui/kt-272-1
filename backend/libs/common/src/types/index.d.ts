import { UserRole, SortOrder } from '../enums';
export interface IPaginationParams {
    page: number;
    pageSize: number;
    sortBy?: string;
    sortOrder?: SortOrder;
}
export interface IPaginationResult<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}
export interface IResponse<T = any> {
    code: number;
    message: string;
    data?: T;
    timestamp: number;
}
export interface ICurrentUser {
    id: string;
    username: string;
    email: string;
    role: UserRole;
    enterpriseId?: string;
    supplierId?: string;
}
export interface IStateTransition<T> {
    from: T | T[] | '*';
    to: T;
    conditions?: Array<(...args: any[]) => boolean>;
}
export interface IStateMachineConfig<T> {
    initialState: T;
    transitions: IStateTransition<T>[];
    name?: string;
}
export interface IAddress {
    province: string;
    city: string;
    district: string;
    detail: string;
    zipCode?: string;
}
export interface IAuditLog {
    operatorId: string;
    operatorName: string;
    action: string;
    oldValue?: any;
    newValue?: any;
    timestamp: number;
    remark?: string;
}
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends Array<infer U> ? Array<DeepPartial<U>> : T[P] extends ReadonlyArray<infer U> ? ReadonlyArray<DeepPartial<U>> : DeepPartial<T[P]>;
};
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
