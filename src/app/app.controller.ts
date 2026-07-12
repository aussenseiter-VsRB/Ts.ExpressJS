import { Controller, Get, UseInterceptors, UseGuards } from '#core/index.js';
import { AppService } from './app.service.js';
import { LoggingInterceptor } from '#core/interceptors/logging.interceptor.js';
import { TransformInterceptor } from '#core/interceptors/transform.interceptor.js';
import { Public } from '#shared/decorators/public.decorator.js';
import { AuthGuard } from '#core/guards/auth.guard.js';

@UseInterceptors(LoggingInterceptor, TransformInterceptor)
@Controller('/')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Public()
  @UseGuards(AuthGuard)
  @Get()
  getHello() {
    return this.appService.getHello();
  }
}
