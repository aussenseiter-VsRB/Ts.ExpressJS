# Decorators

## Quick Reference

### Class Decorators

| Decorator | Purpose | Source |
|-----------|---------|--------|
| `@Module({...})` | Declares module metadata (imports, controllers, providers, exports) | `core/decorators/module.decorator.ts` |
| `@Controller(path)` | Sets base route path for all methods in the controller | `core/decorators/controller.decorator.ts` |
| `@Injectable()` | Marks class as DI-resolvable, captures constructor param types | `core/decorators/injectable.decorator.ts` |
| `@UseGuards(...guards)` | Applies guards to all methods in the controller | `core/decorators/guards.decorator.ts` |
| `@UseInterceptors(...i)` | Applies interceptors to all methods in the controller | `core/decorators/interceptors.decorator.ts` |
| `@UsePipes(...pipes)` | Applies pipes to all methods in the controller | `core/decorators/pipes.decorator.ts` |
| `@UseFilters(...filters)` | Applies exception filters to all methods in the controller | `core/decorators/filters.decorator.ts` |
| `@Public()` | Marks entire controller as publicly accessible (bypasses auth) | `shared/decorators/public.decorator.ts` |
| `@Roles(...roles)` | Sets required roles for all methods in the controller | `shared/decorators/roles.decorator.ts` |

### Method Decorators

| Decorator | Purpose | Source |
|-----------|---------|--------|
| `@Get(path?)` | Registers GET route handler | `core/decorators/method.decorators.ts` |
| `@Post(path?)` | Registers POST route handler | `core/decorators/method.decorators.ts` |
| `@Put(path?)` | Registers PUT route handler | `core/decorators/method.decorators.ts` |
| `@Delete(path?)` | Registers DELETE route handler | `core/decorators/method.decorators.ts` |
| `@Patch(path?)` | Registers PATCH route handler | `core/decorators/method.decorators.ts` |
| `@Options(path?)` | Registers OPTIONS route handler | `core/decorators/method.decorators.ts` |
| `@Head(path?)` | Registers HEAD route handler | `core/decorators/method.decorators.ts` |
| `@UseGuards(...guards)` | Applies guards to this method only | `core/decorators/guards.decorator.ts` |
| `@UseInterceptors(...i)` | Applies interceptors to this method only | `core/decorators/interceptors.decorator.ts` |
| `@UsePipes(...pipes)` | Applies pipes to this method only | `core/decorators/pipes.decorator.ts` |
| `@UseFilters(...filters)` | Applies filters to this method only | `core/decorators/filters.decorator.ts` |
| `@Public()` | Marks this handler as publicly accessible | `shared/decorators/public.decorator.ts` |
| `@Roles(...roles)` | Sets required roles for this method | `shared/decorators/roles.decorator.ts` |

### Parameter Decorators

| Decorator | Extracts | Source |
|-----------|----------|--------|
| `@Param(key?)` | `req.params[key]` or all params | `core/decorators/param.decorators.ts` |
| `@Body()` | `req.body` | `core/decorators/param.decorators.ts` |
| `@Query()` | `req.query` | `core/decorators/param.decorators.ts` |
| `@Headers()` | `req.headers` | `core/decorators/param.decorators.ts` |
| `@Req()` | Full `req` object | `core/decorators/param.decorators.ts` |
| `@Res()` | Full `res` object | `core/decorators/param.decorators.ts` |
| `@Next()` | `next` function | `core/decorators/param.decorators.ts` |
| `@Ip()` | `req.ip` | `core/decorators/param.decorators.ts` |
| `@Host()` | `req.hostname` | `core/decorators/param.decorators.ts` |
| `@Protocol()` | `req.protocol` | `core/decorators/param.decorators.ts` |
| `@OriginalUrl()` | `req.originalUrl` | `core/decorators/param.decorators.ts` |
| `@Cookies()` | `req.cookies` | `core/decorators/param.decorators.ts` |
| `@Inject(token)` | Explicit DI token override | `core/decorators/inject.decorator.ts` |
| `@CurrentUser()` | `req.user` (authenticated user) | `shared/decorators/current-user.decorator.ts` |

## Usage Examples

### Full Controller

```typescript
import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query,
  UseGuards, UseInterceptors, UsePipes,
  Public,
} from '#core/index.js';
import { AuthGuard } from '#core/guards/auth.guard.js';
import { LoggingInterceptor } from '#core/interceptors/logging.interceptor.js';
import { ValidationPipe } from '#core/pipes/validation.pipe.js';

@UseInterceptors(LoggingInterceptor)           // Class-level: all methods
@Controller('/users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Public()                                    // Bypasses AuthGuard
  @Get()
  findAll(@Query() query: UserQuery) {
    return this.userService.findAll(query);
  }

  @UseGuards(AuthGuard)                       // Method-level: this method only
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Post()
  @UsePipes(ValidationPipe)                   // Validate DTO
  create(@Body() body: CreateUserDto) {
    return this.userService.create(body);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() body: UpdateUserDto,
  ) {
    return this.userService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }
}
```

## Import Patterns

```typescript
// Individual imports
import { Module } from '#core/decorators/module.decorator.js';
import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post } from '#core/decorators/method.decorators.js';

// Barrel import (recommended)
import { Module, Controller, Get, Post, Param, Body } from '#core/index.js';
```

## See Also

- [Module & Controller Decorators](module-controller.md)
- [HTTP Method Decorators](http-methods.md)
- [Parameter Extraction](parameter-extraction.md)
- [Metadata Decorators](metadata-decorators.md)
