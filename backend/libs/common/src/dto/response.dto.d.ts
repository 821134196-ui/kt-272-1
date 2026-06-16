export declare class ResponseDto<T = any> {
    code: number;
    message: string;
    data?: T;
    timestamp: number;
    private constructor();
    static success<T>(data?: T, message?: string): ResponseDto<T>;
    static error(message: string, code?: number): ResponseDto;
    static unauthorized(message?: string): ResponseDto;
    static forbidden(message?: string): ResponseDto;
    static notFound(message?: string): ResponseDto;
    static internalError(message?: string): ResponseDto;
}
