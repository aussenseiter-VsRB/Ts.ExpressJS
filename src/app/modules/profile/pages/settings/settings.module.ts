import { Router, type Express } from 'express';
import { Module } from '#core/decorators/module.decorator.js';
import { SettingsController } from './settings.controller.js';
import { SettingsService } from './settings.service.js';


@Module({
  imports: [],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService],
})
export class SettingsModule {
  static readonly routePrefix = 'settings';

  static readonly pages: Record<string, any> = {
    
  };

  static getRoutes(_app?: Express): Router {
    const router = Router();

    router.get('/', (_req, res) => {
      res.json({
        module: 'SettingsModule',
        message: 'page root',
        route: '/settings',
        pages: [],
      });
    });

    return router;
  }
}
