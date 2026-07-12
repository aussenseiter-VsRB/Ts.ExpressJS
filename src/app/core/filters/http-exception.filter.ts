import type { ExceptionFilter, ArgumentsHost } from '#core/interfaces.js';
import { HttpException } from '../exceptions/http.exception.js';
import { nowIso } from '#shared/utils/date.utils.js';

export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    if (exception instanceof HttpException) {
      response.status(exception.statusCode).json({
        statusCode: exception.statusCode,
        message: exception.message,
        error: exception.error,
        timestamp: nowIso(),
        path: request.url,
      });
      return;
    }

    response.status(500).json({
      statusCode: 500,
      message: exception?.message || 'Internal server error',
      error: 'Internal Server Error',
      timestamp: nowIso(),
      path: request.url,
    });
  }
}

export {
  HttpException,
  BadRequestException,
  UnauthorizedException,
  ForbiddenException,
  NotFoundException,
  ConflictException,
  InternalServerErrorException,
} from '../exceptions/http.exception.js';
