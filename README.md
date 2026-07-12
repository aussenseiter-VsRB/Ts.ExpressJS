# Ts.ExpressJS

NestJS-style module architecture on Express.js with TypeScript, recursive sub-pages, and full middleware pipeline.

## Quick Start

```bash
npm install
npx prisma generate
npm run dev
# Server runs on http://localhost:3000
```

## Architecture

```
src/app/
├── core/                    # Framework core (DI, decorators, middleware pipeline)
│   ├── decorators/          # @Module, @Controller, @Injectable, @Get, @Post, etc.
│   ├── di/                  # Container, tokens, injection
│   ├── module/              # Module registry, base Module class
│   ├── guards/              # AuthGuard, RolesGuard
│   ├── interceptors/        # LoggingInterceptor, TransformInterceptor
│   ├── pipes/               # ValidationPipe, ParseIntPipe, etc.
│   ├── filters/             # HttpExceptionFilter
│   ├── middleware/           # Request logging
│   └── exceptions/          # HttpException hierarchy
├── config/                  # ConfigService, DatabaseModule, PrismaService
├── shared/                  # Utilities, constants, custom decorators (@CurrentUser, @Roles, @Public)
├── modules/                 # Feature modules (recursive pages)
│   └── profile/
│       ├── profile.module.ts
│       ├── profile.controller.ts
│       ├── profile.service.ts
│       └── pages/
│           ├── edit/
│           │   └── pages/advanced/
│           │       └── pages/sections/   # 3+ levels deep
│           └── settings/
└── app.module.ts            # Root module
```

## Generator Commands

```bash
# Create module with initial pages
npm run module:create -- <name> --pages=edit,settings

# Create nested pages (recursive, any depth)
npm run page:create -- <module> <page> [<child>...]

# Delete module or page (recursive cleanup)
npm run module:delete -- <name>
npm run page:delete -- <module> <page> [<child>...]
```

### Example

```bash
npm run module:create -- user --pages=profile,dashboard
npm run page:create -- user profile settings    # /user/profile/settings
npm run page:create -- user dashboard analytics  # /user/dashboard/analytics
```

Generates:
```
modules/user/
├── user.module.ts, user.controller.ts, user.service.ts
└── pages/
    ├── profile/
    │   ├── profile.module.ts, profile.controller.ts
    │   └── pages/settings/    # 2 levels deep
    └── dashboard/
        ├── dashboard.module.ts
        └── pages/analytics/   # 2 levels deep
```

## Decorators

### Module & Controller
```typescript
@Module({ imports: [...], controllers: [...], providers: [...], exports: [...] })
@Controller('/path')
```

### Route Handlers
```typescript
@Get()           @Post()          @Put(':id')
@Delete(':id')   @Patch(':id')
```

### Parameter Extraction
```typescript
@Param('id')     @Body()          @Query()
@Req()           @Res()           @CurrentUser()
```

### Middleware Pipeline
```typescript
@UseGuards(AuthGuard, RolesGuard)
@UseInterceptors(LoggingInterceptor, TransformInterceptor)
@UsePipes(ValidationPipe)
@UseFilters(HttpExceptionFilter)
@Public()    // Skips AuthGuard
@Roles('admin')
```

## Route Resolution

Routes are resolved through the module hierarchy via `static routePrefix`:

```
ProfileModule (routePrefix: 'profile')
  └─ EditModule (routePrefix: 'edit')
       └─ AdvancedModule (routePrefix: 'advanced')
            └─ SectionsModule (routePrefix: 'sections')

Result: /profile → /profile/edit → /profile/edit/advanced → /profile/edit/advanced/sections
```

## Prisma

Uses `@prisma/adapter-pg` (Prisma v7 adapter pattern):

```bash
npx prisma migrate dev --name init
npx prisma generate
```

`PrismaService` extends `PrismaClient` and is available via DI everywhere.

## Key Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | tsc --watch + node --watch |
| `npm run build` | tsc |
| `npm start` | node dist/src/main.js |
| `npm run typecheck` | tsc --noEmit |
| `npx prisma generate` | Regenerate Prisma client |
