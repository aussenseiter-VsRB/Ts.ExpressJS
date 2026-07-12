import { Module } from '#core/decorators/module.decorator.js';
import { ConfigService } from '#config/config.service.js';
import { ValidationPipe } from './pipes/validation.pipe.js';
import { LoggingInterceptor } from './interceptors/logging.interceptor.js';
import { TransformInterceptor } from './interceptors/transform.interceptor.js';
import { HttpExceptionFilter } from './filters/http-exception.filter.js';
import { AuthGuard } from './guards/auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';

@Module({
  imports: [],
  controllers: [],
  providers: [
    ConfigService,
    ValidationPipe,
    LoggingInterceptor,
    TransformInterceptor,
    HttpExceptionFilter,
    AuthGuard,
    RolesGuard,
  ],
  exports: [
    ConfigService,
    ValidationPipe,
    LoggingInterceptor,
    TransformInterceptor,
    HttpExceptionFilter,
    AuthGuard,
    RolesGuard,
  ],
})
export class CoreModule {}
