import type { NestInterceptor, ExecutionContext, CallHandler } from '#core/interfaces.js';
import { nowIso } from '#shared/utils/date.utils.js';

export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any {
    const request = context.getRequest();
    return next.handle().then((data) => {
      return {
        data,
        message: 'success',
        timestamp: nowIso(),
        path: request.url,
      };
    });
  }
}
