# Complete Migration Plan: Feature-based Express → NestJS-style Module Architecture (TypeScript + Recursive Pages)

## Current State (Phase 0 ✅ Complete)
- TypeScript setup with strict mode, decorators, path aliases
- Package.json with import aliases (`#/*`, `#core/*`, `#modules/*`, `#config/*`, `#shared/*`)
- Core DI system: Container, Tokens, Decorators (@Module, @Controller, @Injectable, @Inject, @Get/@Post/etc, @Param/@Body/@Query)
- Module Registry with lifecycle hooks

---

## Phase 1: Core Module System ✅ COMPLETE
**Files Created:**
- `src/app/core/di/tokens.ts` - Injection tokens, metadata keys, Provider types
- `src/app/core/di/container.ts` - DI Container with circular dependency detection
- `src/app/core/decorators/*.ts` - All decorators (Module, Controller, Injectable, Inject, HTTP methods, Params, Guards, Interceptors, Pipes, Filters)
- `src/app/core/module/module.ts` - Base Module class with lifecycle hooks
- `src/app/core/module/module-registry.ts` - Module registration, controller instantiation, route mounting
- Barrel exports at `src/app/core/decorators/index.ts`, `src/app/core/module/index.ts`

---

## Phase 2: Core Infrastructure Modules (NEXT)

### 2.1 ConfigModule (`src/app/config/`)
```
src/app/config/
├── config.module.ts          # @Module({ global: true, providers: [ConfigService], exports: [ConfigService] })
├── config.service.ts         # ConfigService with .env loading, validation (zod), get<T>(key)
├── config.interface.ts       # ConfigSchema interface
└── index.ts                  # Barrel export
```

**Implementation:**
- `ConfigService` loads `.env` via `dotenv`, validates with Zod schema
- Global module (available everywhere without import)
- Typed access: `configService.get<string>('DATABASE_URL')`

### 2.2 DatabaseModule (`src/app/config/`)
```
src/app/config/
├── database.module.ts        # @Module({ global: true, providers: [PrismaService], exports: [PrismaService] })
├── prisma.service.ts         # PrismaService extends PrismaClient, implements OnModuleInit/OnModuleDestroy
└── index.ts                  # Barrel export
```

**Implementation:**
- `PrismaService` extends `PrismaClient`, connects on `onModuleInit()`, disconnects on `onModuleDestroy()`
- Global module (available everywhere)
- Prisma client generated to `src/generated/prisma` (existing config)

### 2.3 CoreModule (`src/app/core/`)
```
src/app/core/
├── core.module.ts            # @Module({ global: true, imports: [...], providers: [...], exports: [...] })
├── middleware/
│   ├── helmet.middleware.ts        # Helmet, CORS, Compression
│   └── logging.middleware.ts # Request logging
├── pipes/
│   ├── validation.pipe.ts    # class-validator + class-transformer
│   └── transform.pipe.ts     # Payload transformation
├── guards/
│   ├── auth.guard.ts         # JWT validation
│   └── roles.guard.ts        # Role-based access
├── interceptors/
│   ├── logging.interceptor.ts # Request/response logging
│   └── transform.interceptor.ts # Standardize response format
├── filters/
│   └── http-exception.filter.ts # Global exception handling
└── index.ts                  # Barrel export
```

**Implementation:**
- Global module with all cross-cutting concerns
- Registers global middleware, pipes, guards, interceptors, filters

### 2.4 SharedModule (`src/app/shared/`)
```
src/app/shared/
├── shared.module.ts          # @Module({ providers: [...], exports: [...] })
├── utils/
│   ├── date.utils.ts
│   ├── string.utils.ts
│   └── validation.utils.ts
├── constants/
│   └── app.constants.ts
├── decorators/
│   ├── current-user.decorator.ts
│   ├── roles.decorator.ts
│   └── public.decorator.ts
├── interfaces/
│   ├── api-response.interface.ts
│   └── pagination.interface.ts
└── index.ts                  # Barrel export
```

**Implementation:**
- Common utilities, DTOs, decorators, interfaces
- Non-global (must import explicitly)

---

## Phase 3: Recursive Module/Page Generators (TypeScript)

### Tools Structure:
```
tools/
├── createModule.ts           # Creates module + optional initial pages
├── createPage.ts             # Creates nested page at any depth
├── deleteModule.ts           # Deletes module + all nested pages
├── deletePage.ts             # Deletes specific page + children
├── templates/
│   ├── module/
│   │   ├── module.ejs.ts
│   │   ├── controller.ejs.ts
│   │   ├── service.ejs.ts
│   │   ├── routes.ejs.ts
│   │   └── interface.ejs.ts
│   └── page/
│       ├── module.ejs.ts
│       ├── controller.ejs.ts
│       ├── service.ejs.ts
│       ├── routes.ejs.ts
│       └── interface.ejs.ts
└── utils/
    ├── file-system.ts
    ├── path-resolver.ts
    └── template-engine.ts
```

### Commands:
```bash
# Create module with initial pages
npm run module:create profile --pages=edit,settings

# Create nested pages (recursive)
npm run page:create profile edit              # /profile/edit
npm run page:create profile edit advanced     # /profile/edit/advanced
npm run page:create profile edit advanced sections  # /profile/edit/advanced/sections

# Delete (recursive)
npm run page:delete profile edit advanced     # removes advanced + children
npm run module:delete profile                 # removes entire tree
```

---

## Phase 4: Migrate Existing Features → Modules

For each feature in `src/features/`:
1. Create module in `src/app/modules/<feature>/`
2. Migrate service → `<feature>.service.ts` with `@Injectable()`
3. Migrate controller → `<feature>.controller.ts` with `@Controller()`
4. Migrate routes → `<feature>.routes.ts`
5. Create `<feature>.interface.ts` with TypeScript interfaces
6. Create `<feature>.module.ts` with `@Module()`
6. Register in `src/app/app.module.ts`

---

## Phase 5: Profile Module with Recursive Sub-pages (Reference Implementation)

```
src/app/modules/profile/
├── profile.module.ts
├── profile.controller.ts      # GET /profile
├── profile.service.ts
├── profile.routes.ts
├── profile.interface.ts
└── pages/
    ├── edit/
    │   ├── edit.module.ts
    │   ├── edit.controller.ts # GET /profile/edit, PUT /profile/edit
    │   ├── edit.service.ts
    │   ├── edit.routes.ts
    │   ├── edit.interface.ts
    │   └── pages/
    │       └── advanced/
    │           ├── advanced.module.ts
    │           ├── advanced.controller.ts # GET /profile/edit/advanced
    │           ├── advanced.service.ts
    │           ├── advanced.routes.ts
    │           └── advanced.interface.ts
    └── settings/
        ├── settings.module.ts
        ├── settings.controller.ts # GET /profile/settings, PUT /profile/settings
        ├── settings.service.ts
        ├── settings.routes.ts
        ├── settings.interface.ts
        └── pages/
            └── security/
                ├── security.module.ts
                ├── security.controller.ts # GET /profile/settings/security
                ├── security.service.ts
                ├── security.routes.ts
                └── security.interface.ts
```

**Route Registration Pattern (Recursive):**
```typescript
// In parent module's routes file
import { Router } from 'express';
import { ProfileController } from './profile.controller.js';
import { EditPageModule } from './pages/edit/edit.module.js';

export const profileRoutes = (app: Express) => {
  const router = Router();
  const controller = new ProfileController();
  
  router.get('/profile', controller.getProfile.bind(controller));
  
  // Recursive mount
  const mountChildRoutes = (parentPath: string, childModule: any) => {
    const childRouter = childModule.getRoutes(app);
    app.use(parentPath, childRouter);
    
    if (childModule.pages) {
      Object.values(childModule.pages).forEach(grandChild => 
        mountChildRoutes(`${parentPath}/${childModule.routePrefix}`, grandChild)
      );
    }
  };
  
  mountChildRoutes('/profile', EditPageModule);
  mountChildRoutes('/profile', SettingsPageModule);
  
  return router;
};
```

---

## Phase 6: NestJS Core Features (Full Implementation)

### 6.1 Guards (`src/app/core/guards/`)
- `AuthGuard` - JWT verification, attaches user to request
- `RolesGuard` - Checks `@Roles()` metadata
- `@UseGuards(AuthGuard, RolesGuard)` decorator

### 6.2 Pipes (`src/app/core/pipes/`)
- `ValidationPipe` - class-validator + class-transformer
- `TransformPipe` - ParseInt, ParseBool, ParseArray, etc.
- `@UsePipes(ValidationPipe)` decorator

### 6.3 Interceptors (`src/app/core/interceptors/`)
- `LoggingInterceptor` - Request/response logging with timing
- `TransformInterceptor` - Wraps response in `{ data, timestamp, path }`
- `CacheInterceptor` - Response caching
- `@UseInterceptors(LoggingInterceptor)` decorator

### 6.4 Exception Filters (`src/app/core/filters/`)
- `HttpExceptionFilter` - Formats all errors as `{ statusCode, message, error, timestamp, path }`
- `@UseFilters(HttpExceptionFilter)` decorator

### 6.5 Custom Decorators (`src/app/shared/decorators/`)
- `@CurrentUser()` - Extract user from request
- `@Roles(...roles)` - Set role metadata
- `@Public()` - Skip auth guard
- `@Req()`, `@Res()`, `@Next()` - Parameter decorators

---

## Phase 7: Cleanup & Finalization

### Remove:
- `src/app.js`, `src/server.js`, `src/config/db.js`
- `src/features/` (after migration)
- `src/core/middleware/`, `src/core/utils/` (moved)
- `tools/createModule.js`, `tools/deleteModule.js` (old JS versions)

### Update:
- `package.json` scripts (already done in Phase 0)
- `.gitignore` - add `dist/`
- `README.md` - Document new architecture

---

## TypeScript Configuration (Already Done)

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "strict": true,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "paths": {
      "#/*": ["src/*"],
      "#core/*": ["src/app/core/*"],
      "#modules/*": ["src/app/modules/*"],
      "#config/*": ["src/app/config/*"],
      "#shared/*": ["src/app/shared/*"]
    }
  }
}
```

**Import Usage:**
```typescript
import { Module } from '#/core/decorators/module.decorator.js';
import { ProfileService } from '#/modules/profile/profile.service.js';
import { PrismaService } from '#/config/prisma.service.js';
import { ConfigService } from '#/config/config.service.js';
```

---

## Validation Checklist

- [x] Phase 0: TypeScript setup
- [x] Phase 1: Core Module System
- [x] Phase 2: ConfigModule, DatabaseModule, CoreModule, SharedModule
- [x] Phase 3: Recursive generators (createModule, createPage, deleteModule, deletePage)
- [x] Phase 4: Migrate existing features (no features to migrate, old files removed)
- [x] Phase 5: Profile module with recursive sub-pages (edit/advanced/sections + settings)
- [x] Phase 6: Guards, Pipes, Interceptors, Filters, Custom Decorators (runtime wired)
- [x] Phase 7: Cleanup old structure + README
- [x] `npm run typecheck` passes
- [x] `npm run build` produces valid `dist/`
- [x] `npm run dev` starts server
- [x] All imports use `#/*` aliases