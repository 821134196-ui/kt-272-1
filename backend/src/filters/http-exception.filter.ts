import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const traceId = uuidv4();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof HttpException
        ? exception.getResponse()
        : 'Internal Server Error';

    const errorMessage =
      typeof message === 'string'
        ? message
        : (message as any).message || 'Unknown error';

    const errors =
      typeof message === 'object' && (message as any).errors
        ? (message as any).errors
        : undefined;

    if (status >= 500) {
      this.logger.error(
        `[${traceId}] ${request.method} ${request.url} - ${status} - ${errorMessage}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(
        `[${traceId}] ${request.method} ${request.url} - ${status} - ${errorMessage}`,
      );
    }

    response.status(status).json({
      success: false,
      code: status,
      message: errorMessage,
      errors,
      timestamp: new Date().toISOString(),
      traceId,
      path: request.url,
    });
  }
}
