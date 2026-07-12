# Module System

## The `@Module` Decorator

Every module is a class decorated with `@Module()` declaring its dependencies:

```typescript
import { Module } from '#core/decorators/module.decorator.js';

@Module({
  imports: [ChildModuleA, ChildModuleB],    // Modules this module depends on
  controllers: [MyController],             // Route handler classes
  providers: [MyService],                  // Injectable services
  exports: [MyService],                    // Providers available to parent modules
})
export class MyModule {}
```

## Module Properties

### `imports`
Other modules whose exported providers are available for injection in this module's controllers and providers.

```typescript
@Module({ imports: [DatabaseModule, ConfigModule] })
export class UserModule {}
// UserModule's controllers can inject PrismaService and ConfigService
```

### `controllers`
Classes decorated with `@Controller()` that handle HTTP requests. Each controller's routes are registered when the module is processed by the `ModuleRegistry`.

### `providers`
Classes decorated with `@Injectable()` that are instantiated via the DI container and made available for injection within this module.

### `exports`
Providers that this module makes available to other modules that import it. Without `exports`, providers are module-scoped (private).

## Static Module Properties

Generated modules also have static properties for routing:

```typescript
export class ProfileModule {
  static readonly routePrefix = 'profile';    // URL path segment
  static readonly pages: Record<string, any> = {  // Child page modules
    edit: EditModule,
    settings: SettingsModule,
  };

  static getRoutes(app?: Express): Router { ... }  // Manual route assembly
}
```

## Module Hierarchy

Modules form a tree processed recursively by the `ModuleRegistry`:

```
AppModule (root, no routePrefix)
├── CoreModule (global, no routePrefix)
├── ConfigModule (no routePrefix)
├── DatabaseModule (no routePrefix)
└── ProfileModule (routePrefix: 'profile')
    ├── EditModule (routePrefix: 'edit')
    │   └── AdvancedModule (routePrefix: 'advanced')
    │       └── SectionsModule (routePrefix: 'sections')
    └── SettingsModule (routePrefix: 'settings')
```

Registration order: imports are registered depth-first before the parent module. This ensures all dependencies are available.

## Lifecycle Hooks

Modules can implement lifecycle interfaces:

```typescript
import { Module } from '#core/decorators/module.decorator.js';
import { OnModuleInit, OnModuleDestroy } from '#core/module/module.js';

@Module({ providers: [PrismaService] })
export class DatabaseModule implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    // Called after all providers are registered
  }

  async onModuleDestroy() {
    // Called during graceful shutdown
  }
}
```

| Interface | When Called |
|-----------|------------|
| `OnModuleInit` | After the module's providers are all registered |
| `OnModuleDestroy` | During `registry.destroy()` (graceful shutdown) |
| `OnApplicationBootstrap` | After all modules are registered |
| `OnApplicationShutdown` | On process signal (SIGTERM/SIGINT) |

## Global Modules

There is no explicit `global` flag in this framework. Instead, modules that need to provide services globally should be imported by the root `AppModule`. The `CoreModule` follows this pattern — it is imported by `AppModule` and exports all framework-level providers.

```typescript
// app.module.ts
@Module({
  imports: [CoreModule, ConfigModule, DatabaseModule, ProfileModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

## Barrel Exports

Each layer provides barrel `index.ts` files for clean imports:

```typescript
// Instead of:
import { Module } from '#core/decorators/module.decorator.js';
import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post } from '#core/decorators/method.decorators.js';

// Use:
import { Module, Controller, Get, Post } from '#core/index.js';
```
