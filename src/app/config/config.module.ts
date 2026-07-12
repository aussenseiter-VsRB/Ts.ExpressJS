import { Module } from '#core/decorators/module.decorator.js';
import { ConfigService } from './config.service.js';

@Module({
  providers: [ConfigService],
  exports: [ConfigService],
})
export class ConfigModule {}
