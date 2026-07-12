import { Module } from '#core/decorators/module.decorator.js';
import { type Express, Router } from 'express';
import { CoreModule } from '#core/core.module.js';
import { ConfigModule } from '#config/config.module.js';
import { DatabaseModule } from '#config/database.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ProfileModule } from '#modules/profile/profile.module.js';

@Module({
  imports: [CoreModule, ConfigModule, DatabaseModule, ProfileModule],
  controllers: [AppController],
  providers: [AppService],
  exports: [AppService],
})
export class AppModule {
  static getRoutes(_app?: Express): Router {
    const router = Router();
    const controller = new AppController(new AppService());
    router.get('/', (_req, res) => res.json(controller.getHello()));
    const profileRouter = ProfileModule.getRoutes();
    router.use('/', profileRouter);
    return router;
  }
}
