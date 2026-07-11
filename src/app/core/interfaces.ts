export interface ExecutionContext {
  getRequest(): any;
  getResponse(): any;
  getType(): 'http' | 'ws' | 'graphql';
  switchToHttp(): { getRequest(): any; getResponse(): any };
  getClass(): Function;
  getHandler(): Function;
}

export interface ArgumentsHost {
  getRequest(): any;
  getResponse(): any;
  getType(): 'http' | 'ws' | 'graphql';
  switchToHttp(): { getRequest(): any; getResponse(): any };
}

export interface CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean>;
}

export interface CallHandler {
  handle(): Promise<any>;
}

export interface NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any;
}

export interface PipeTransform<T = any, R = any> {
  transform(value: T, metadata: ArgumentMetadata): R | Promise<R>;
}

export interface ArgumentMetadata {
  type: 'body' | 'query' | 'param' | 'custom';
  metatype?: Function;
  data?: string;
}

export interface ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): any;
}