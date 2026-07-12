# Dependency Injection

## Overview

The DI container is a singleton that manages service lifetimes. It uses `reflect-metadata` to automatically resolve constructor parameters — no manual wiring needed.

## The Container

```typescript
import { container } from '#core/di/container.js';

// Register
container.register({ provide: MyToken, useValue: instance });
container.registerAll([...providers]);

// Resolve (lazy singleton — created on first access, cached after)
const service = container.resolve(MyService);

// Query
container.has(MyService);  // boolean
```

## `@Injectable()`

Marks a class as DI-resolvable. Captures constructor parameter types via `emitDecoratorMetadata`:

```typescript
import { Injectable } from '#core/decorators/injectable.decorator.js';

@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}
  // ↑ design:paramtypes captures [PrismaService] automatically
}
```

## `@Inject(token)`

Overrides the auto-reflected type for a specific constructor parameter:

```typescript
import { Inject } from '#core/decorators/inject.decorator.js';
import { createInjectionToken } from '#core/di/tokens.js';

const MAIL_TOKEN = createInjectionToken<string>('MAIL_SERVICE');

@Injectable()
export class NotificationService {
  constructor(
    @Inject(MAIL_TOKEN) private readonly mailer: string,
  ) {}
}
```

## Provider Patterns

### Class Provider (Auto-resolved)

The most common pattern. The container reads `design:paramtypes`, resolves each dependency, and calls `new Class(...deps)`:

```typescript
@Module({
  providers: [UserService, ProfileService],
})
export class UserModule {}
```

### Value Provider

Register a pre-built instance:

```typescript
@Module({
  providers: [
    { provide: 'API_KEY', useValue: 'abc123' },
  ],
})
export class ConfigModule {}
```

### Factory Provider

Create instances with custom logic. `inject` declares dependencies passed as arguments:

```typescript
@Module({
  providers: [
    {
      provide: 'CACHE',
      useFactory: (config: ConfigService) => {
        return createCache(config.get('REDIS_URL'));
      },
      inject: [ConfigService],
    },
  ],
})
export class CacheModule {}
```

### Class-as-Token Provider

Use one class to create an instance registered under a different token:

```typescript
@Module({
  providers: [
    { provide: 'LOGGER', useClass: WinstonLogger },
  ],
})
export class LoggingModule {}
```

## Resolution Algorithm

When `container.resolve(token)` is called:

1. **Check instance cache** — return immediately if already created
2. **Circular dependency detection** — throws if resolution is already in progress for this token
3. **Resolve provider** — handles `useValue`, `useFactory`, `useClass`, or bare `@Injectable()` class
4. **Constructor injection** — reads `design:paramtypes` and `@Inject` tokens, resolves each
5. **Cache instance** — stored for subsequent resolutions

## Token System

Tokens can be classes, Symbols, or typed Symbols:

```typescript
import { createInjectionToken, type InjectionToken } from '#core/di/tokens.js';

// Class token (most common — the class IS the token)
@Injectable()
export class UserService {}
// container.resolve(UserService) works directly

// Symbol token
const DB_TOKEN = createInjectionToken<Database>('DATABASE');

// Typed token (for type-safe generic providers)
const CONFIG_TOKEN = createInjectionToken<ConfigService>('CONFIG');
```

## Metadata Keys

All decorator metadata is stored under `METADATA_KEYS` symbols:

```typescript
// From #core/di/tokens.ts
METADATA_KEYS.MODULE           // Module metadata
METADATA_KEYS.CONTROLLER       // Controller marker
METADATA_KEYS.CONTROLLER_PATH  // Controller base path
METADATA_KEYS.INJECTABLE       // Injectable marker
METADATA_KEYS.ROUTE_METHOD     // HTTP route metadata
METADATA_KEYS.PARAM_TYPES      // Parameter extraction metadata
METADATA_KEYS.GUARDS           // Guard classes
METADATA_KEYS.INTERCEPTORS     // Interceptor classes
METADATA_KEYS.PIPES            // Pipe classes
METADATA_KEYS.FILTERS          // Filter classes
```
