import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post, Put, Delete, Patch } from '#core/decorators/method.decorators.js';
import { Param, Body, Query } from '#core/decorators/param.decorators.js';
import { EditService } from './edit.service.js';

@Controller('/edit')
export class EditController {
  constructor(private readonly edit: EditService) {}

  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    return this.edit.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.edit.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.edit.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.edit.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.edit.delete(id);
  }
}
