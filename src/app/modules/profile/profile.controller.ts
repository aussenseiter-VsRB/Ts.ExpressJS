import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post, Put, Delete, Patch } from '#core/decorators/method.decorators.js';
import { Param, Body, Query } from '#core/decorators/param.decorators.js';
import { ProfileService } from './profile.service.js';

@Controller('/profile')
export class ProfileController {
  constructor(private readonly profile: ProfileService) {}

  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    return this.profile.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.profile.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.profile.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.profile.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.profile.delete(id);
  }
}
