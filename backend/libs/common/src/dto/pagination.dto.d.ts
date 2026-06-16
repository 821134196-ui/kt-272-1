import { SortOrder } from '../enums';
export declare class PaginationDto {
    page: number;
    pageSize: number;
    sortBy?: string;
    sortOrder?: SortOrder;
}
export declare class PaginationResultDto<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    constructor(items: T[], total: number, page: number, pageSize: number);
}
