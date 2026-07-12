import { Router, type Express } from 'express';
import { Module } from '#core/decorators/module.decorator.js';
import { SectionsController } from './sections.controller.js';
import { SectionsService } from './sections.service.js';


@Module({
  imports: [],
  controllers: [SectionsController],
  providers: [SectionsService],
  exports: [SectionsService],
})
export class SectionsModule {
  static readonly routePrefix = 'sections';

  static readonly pages: Record<string, any> = {
    
  };

  static getRoutes(_app?: Express): Router {
    const router = Router();

    router.get('/', (_req, res) => {
      res.json({
        module: 'SectionsModule',
        message: 'page root',
        route: '/sections',
        pages: [],
      });
    });

    return router;
  }
}
