# Architecture

## Overview

Ts.ExpressJS is a NestJS-inspired framework built on Express 5. It provides a modular architecture with dependency injection, decorator-based routing, and a full middleware pipeline — all powered by `reflect-metadata`.

## Request Lifecycle

```
HTTP Request
    │
    ▼
Express Middleware (JSON, logging)
    │
    ▼
ModuleRegistry Route Matching
    │
    ▼
Guards ────────────── @UseGuards(AuthGuard, RolesGuard)
    │                  → canActivate() checked in order
    │                  → 401/403 returned on failure
    ▼
Argument Extraction ─ @Param, @Body, @Query, @CurrentUser
    │
    ▼
Pipes ─────────────── @UsePipes(ValidationPipe)
    │                  → Each param transformed/validated
    ▼
Interceptors ──────── @UseInterceptors(LoggingInterceptor)
    │                  → CallHandler chain wraps handler
    ▼
Controller Handler ── @Get(), @Post(), etc.
    │
    ▼
Response (or Filters catch exceptions)
```

## Key Concepts

### Modules
Groups of related controllers, services, and imports. Each module declares its dependencies and exports. Modules form a tree with `AppModule` at the root.

→ [Module System](module-system.md)

### Routing
Routes are built from the module hierarchy. Each module has a `static routePrefix` that accumulates into the full URL path. Controllers use `@Controller('/')` for module-relative paths.

→ [Routing](routing.md)

### Dependency Injection
A singleton container manages service lifetimes. Classes decorated with `@Injectable()` are automatically resolved. Constructor parameters are injected via `design:paramtypes` metadata.

→ [Dependency Injection](dependency-injection.md)

### Middleware Pipeline
Guards, interceptors, pipes, and filters execute in a defined order around every request. They can be applied at class or method level.

→ [Middleware Pipeline](../middleware-pipeline/)

## Module Hierarchy

```
AppModule
├── CoreModule (global providers)
├── ConfigModule (ConfigService)
├── DatabaseModule (PrismaService)
└── ProfileModule (/profile)
    ├── EditModule (/profile/edit)
    │   └── AdvancedModule (/profile/edit/advanced)
    │       └── SectionsModule (/profile/edit/advanced/sections)
    └── SettingsModule (/profile/settings)
```

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 26+ |
| HTTP | Express 5 |
| Language | TypeScript 7 (strict mode) |
| Compilation | tsc (supports `emitDecoratorMetadata`) |
| Database | Prisma 7 with `@prisma/adapter-pg` |
| Validation | class-validator + class-transformer |
| DI | Custom container with reflect-metadata |
