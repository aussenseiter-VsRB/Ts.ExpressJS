import { Module } from '#core/decorators/module.decorator.js';
import { slugify, capitalize, toPascalCase } from './utils/string.utils.js';
import { nowIso, toIso, addDays } from './utils/date.utils.js';
import { isEmpty, paginate } from './utils/validation.utils.js';
import { APP_CONSTANTS, HTTP_STATUS } from './constants/app.constants.js';

const utils = { slugify, capitalize, toPascalCase, nowIso, toIso, addDays, isEmpty, paginate };

@Module({
  imports: [],
  controllers: [],
  providers: [utils, APP_CONSTANTS, HTTP_STATUS],
  exports: [utils, APP_CONSTANTS, HTTP_STATUS],
})
export class SharedModule {}
