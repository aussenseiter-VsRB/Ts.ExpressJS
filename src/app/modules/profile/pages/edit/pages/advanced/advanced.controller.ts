import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post, Put, Delete, Patch } from '#core/decorators/method.decorators.js';
import { Param, Body, Query } from '#core/decorators/param.decorators.js';
import { AdvancedService } from './advanced.service.js';

@Controller('/advanced')
export class AdvancedController {
  constructor(private readonly advanced: AdvancedService) {}

  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    return this.advanced.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.advanced.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.advanced.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.advanced.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.advanced.delete(id);
  }
}
