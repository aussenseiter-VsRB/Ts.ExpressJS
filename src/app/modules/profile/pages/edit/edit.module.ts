import { Router, type Express } from 'express';
import { Module } from '#core/decorators/module.decorator.js';
import { EditController } from './edit.controller.js';
import { EditService } from './edit.service.js';

import { AdvancedModule } from './pages/advanced/advanced.module.js';


@Module({
  imports: [AdvancedModule, ],
  controllers: [EditController],
  providers: [EditService],
  exports: [EditService],
})
export class EditModule {
  static readonly routePrefix = 'edit';

  static readonly pages: Record<string, any> = {
    advanced: AdvancedModule,
    
  };

  static getRoutes(_app?: Express): Router {
    const router = Router();

    router.get('/', (_req, res) => {
      res.json({
        module: 'EditModule',
        message: 'page root',
        route: '/edit',
        pages: ['advanced', ],
      });
    });

    const advancedRouter = AdvancedModule.getRoutes();
    router.use('/advanced', advancedRouter);

    return router;
  }
}
