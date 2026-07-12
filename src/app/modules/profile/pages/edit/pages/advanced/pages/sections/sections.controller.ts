import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post, Put, Delete, Patch } from '#core/decorators/method.decorators.js';
import { Param, Body, Query } from '#core/decorators/param.decorators.js';
import { SectionsService } from './sections.service.js';

@Controller('/sections')
export class SectionsController {
  constructor(private readonly sections: SectionsService) {}

  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    return this.sections.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.sections.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.sections.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.sections.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.sections.delete(id);
  }
}
