import { Router, type Express } from 'express';
import { Module } from '#core/decorators/module.decorator.js';
import { AdvancedController } from './advanced.controller.js';
import { AdvancedService } from './advanced.service.js';

import { SectionsModule } from './pages/sections/sections.module.js';


@Module({
  imports: [SectionsModule, ],
  controllers: [AdvancedController],
  providers: [AdvancedService],
  exports: [AdvancedService],
})
export class AdvancedModule {
  static readonly routePrefix = 'advanced';

  static readonly pages: Record<string, any> = {
    sections: SectionsModule,
    
  };

  static getRoutes(_app?: Express): Router {
    const router = Router();

    router.get('/', (_req, res) => {
      res.json({
        module: 'AdvancedModule',
        message: 'page root',
        route: '/advanced',
        pages: ['sections', ],
      });
    });

    const sectionsRouter = SectionsModule.getRoutes();
    router.use('/sections', sectionsRouter);

    return router;
  }
}
