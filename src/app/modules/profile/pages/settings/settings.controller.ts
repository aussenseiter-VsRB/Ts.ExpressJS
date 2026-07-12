import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post, Put, Delete, Patch } from '#core/decorators/method.decorators.js';
import { Param, Body, Query } from '#core/decorators/param.decorators.js';
import { SettingsService } from './settings.service.js';

@Controller('/settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) {}

  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    return this.settings.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.settings.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.settings.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.settings.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.settings.delete(id);
  }
}
