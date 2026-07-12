import type { NestInterceptor, ExecutionContext, CallHandler } from '#core/interfaces.js';

export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any {
    const now = Date.now();
    const request = context.getRequest();
    return next.handle().then(
      (result) => {
        const took = Date.now() - now;
        console.log(`[${request.method}] ${request.url} -> ${took}ms`);
        return result;
      },
      (err) => {
        const took = Date.now() - now;
        console.error(`[${request.method}] ${request.url} -> ${took}ms (error)`);
        throw err;
      },
    );
  }
}
