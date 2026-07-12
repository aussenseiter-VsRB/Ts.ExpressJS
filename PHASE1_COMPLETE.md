# Phase 1–3 Complete

## Phase 1: Core Module System ✅
See git log `d8860d2` for details.

## Phase 2: Core Infrastructure Modules ✅

### ConfigModule (`src/app/config/`)
- `ConfigService` — typed `.env` access via `get<T>(key)` and `getOr(key, fallback)`
- `ConfigModule` — `@Module({ providers: [ConfigService], exports: [ConfigService] })`

### DatabaseModule (`src/app/config/`)
- `PrismaService` — extends `PrismaClient`, connects on `onModuleInit()`, disconnects on `onModuleDestroy()`
- `DatabaseModule` — `@Module({ providers: [PrismaService], exports: [PrismaService] })`
- **Generator:** `prisma-client-js` (outputs real JS to `node_modules/.prisma/client`, imported via `@prisma/client`)

### CoreModule (`src/app/core/`)
- `ValidationPipe` (class-validator + class-transformer)
- `ParseIntPipe`, `ParseBoolPipe`, `DefaultValuePipe`, `ParseArrayPipe`
- `AuthGuard`, `RolesGuard`
- `LoggingInterceptor`, `TransformInterceptor`
- `HttpExceptionFilter`
- `requestLoggingMiddleware`
- Shared exceptions: `HttpException`, `BadRequestException`, `UnauthorizedException`, `ForbiddenException`, `NotFoundException`, `ConflictException`, `InternalServerErrorException`

### SharedModule (`src/app/shared/`)
- Utilities: `slugify`, `capitalize`, `toPascalCase`, `nowIso`, `toIso`, `addDays`, `isEmpty`, `paginate`
- Interfaces: `ApiResponse`, `PaginatedResponse`, `ErrorResponse`, `PaginationMeta`
- Constants: `APP_CONSTANTS`, `HTTP_STATUS`
- Custom decorators: `@CurrentUser()`, `@Roles(...)`, `@Public()`

## Phase 3: Recursive Module/Page Generators ✅

### Commands
```bash
npm run module:create -- <name> [--pages=edit,settings]
npm run page:create   -- <module> <page...>    # recursive
npm run module:delete -- <name>
npm run page:delete   -- <module> <page...>    # recursive + parent refresh
```

### Generated Structure
```
modules/<name>/
├── <name>.module.ts        ← @Module + static getRoutes() (recursive mounting)
├── <name>.controller.ts    ← @Controller + CRUD
├── <name>.service.ts       ← @Injectable
├── <name>.interface.ts     ← TypeScript interfaces
└── pages/
    └── <child>/
        ├── <child>.module.ts     ← own getRoutes() nested under parent
        ├── <child>.controller.ts
        ├── <child>.service.ts
        ├── <child>.interface.ts
        └── pages/                ← arbitrary recursion
```

### Recursive Routing Verified
```
GET /profile                        → ProfileModule
GET /profile/edit                   → EditModule
GET /profile/edit/advanced          → AdvancedModule
GET /profile/edit/advanced/sections → SectionsModule
GET /profile/settings               → SettingsModule
```

### Template Engine
Custom `tools/utils/template.ts` with `{{ var }}`, `{{{ raw }}}`, `{{#each items}}`, `{{ this | pascal }}`.

## Key Toolchain Decisions

| Concern | Decision | Reason |
|---------|----------|--------|
| Compilation | `tsc` | Supports `emitDecoratorMetadata` (required for DI) |
| Runtime | `node dist/src/main.js` | Pure JS, no esbuild/tsx runtime dependency |
| Dev server | `tsc --watch` + `node --watch` | Same as NestJS default |
| Path aliases | `tsconfig paths` → `src/`, `package.json imports` → `dist/src/` | tsc doesn't rewrite subpath specifiers |
| Prisma client | `prisma-client-js` | Outputs real `.js`, no `.ts` resolution issues |
| Generator tools | `tsx` (esbuild) | File IO only, no DI metadata needed |
| Recursive routing | `static getRoutes()` per module | Each module exports a Router, parent mounts children |
