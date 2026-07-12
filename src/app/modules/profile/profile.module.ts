import { Router, type Express } from 'express';
import { Module } from '#core/decorators/module.decorator.js';
import { ProfileController } from './profile.controller.js';
import { ProfileService } from './profile.service.js';

import { EditModule } from './pages/edit/edit.module.js';


import { SettingsModule } from './pages/settings/settings.module.js';


@Module({
  imports: [EditModule, 
SettingsModule, ],
  controllers: [ProfileController],
  providers: [ProfileService],
  exports: [ProfileService],
})
export class ProfileModule {
  static readonly routePrefix = 'profile';

  static readonly pages: Record<string, any> = {
    edit: EditModule,
    
settings: SettingsModule,
    
  };

  static getRoutes(_app?: Express): Router {
    const router = Router();

    router.get('/profile', (_req, res) => {
      res.json({
        module: 'ProfileModule',
        message: 'module root',
        route: '/profile',
        pages: ['edit', 
'settings', ],
      });
    });

    const editRouter = EditModule.getRoutes();
    router.use('/profile/edit', editRouter);


    const settingsRouter = SettingsModule.getRoutes();
    router.use('/profile/settings', settingsRouter);

    return router;
  }
}
