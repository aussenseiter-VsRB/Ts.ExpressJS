# Module & Controller Decorators

## `@Module(metadata)`

Class decorator that declares module metadata. This is the foundation of the module system.

### Signature

```typescript
@Module({
  imports?: any[];        // Child modules to register
  controllers?: any[];   // Controller classes
  providers?: any[];     // Injectable service classes or provider objects
  exports?: any[];       // Providers made available to importing modules
})
```

### Example

```typescript
import { Module } from '#core/decorators/module.decorator.js';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { DatabaseModule } from '#config/database.module.js';

@Module({
  imports: [DatabaseModule],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],  // Other modules importing UserModule can inject UserService
})
export class UserModule {}
```

### Metadata Storage

Stores metadata under `METADATA_KEYS.MODULE` and individual keys for imports, controllers, providers, exports. Retrieved via getter functions:

```typescript
import {
  getModuleMetadata,
  getModuleImports,
  getModuleControllers,
  getModuleProviders,
  getModuleExports,
} from '#core/decorators/module.decorator.js';
```

---

## `@Controller(path?)`

Class decorator that sets the base route path for all HTTP method decorators in the controller.

### Signature

```typescript
@Controller(path?: string)  // Default: '/'
```

### Example

```typescript
@Controller('/users')
export class UserController {
  @Get()           // GET /users
  @Get(':id')      // GET /users/:id
  @Post()          // POST /users
}
```

### Path Resolution

The controller path is combined with the module's accumulated base path:

```
Module base path: /api/v1
Controller path:  /users
Route path:       /:id
──────────────────────────
Final URL:        /api/v1/users/:id
```

### Metadata Storage

- `METADATA_KEYS.CONTROLLER` — marks class as a controller
- `METADATA_KEYS.CONTROLLER_PATH` — stores the path string

Retrieved via:

```typescript
import { getControllerPath, isController } from '#core/decorators/controller.decorator.js';

getControllerPath(UserController);  // '/users'
isController(UserController);       // true
```

---

## `@Injectable(options?)`

Class decorator that marks a class as DI-resolvable. Captures constructor parameter types via TypeScript's `emitDecoratorMetadata`.

### Signature

```typescript
@Injectable(options?: {
  providedIn?: 'root';  // Optional: register in root container
})
```

### Example

```typescript
import { Injectable } from '#core/decorators/injectable.decorator.js';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,  // Auto-injected
    private readonly config: ConfigService,  // Auto-injected
  ) {}
}
```

### How It Works

When you decorate a class with `@Injectable()`, TypeScript emits `design:paramtypes` metadata for the constructor. The DI container reads this metadata to resolve dependencies:

```typescript
// What TypeScript emits (conceptually):
Reflect.defineMetadata('design:paramtypes', [PrismaService, ConfigService], UserService);
```

### Metadata Storage

- `METADATA_KEYS.INJECTABLE` — marks class as injectable
- `METADATA_KEYS.INJECTABLE_PARAMS` — constructor param types

Retrieved via:

```typescript
import { isInjectable, getInjectableParams } from '#core/decorators/injectable.decorator.js';

isInjectable(UserService);          // true
getInjectableParams(UserService);   // [PrismaService, ConfigService]
```

---

## `@Inject(token)`

Parameter decorator that overrides the auto-reflected DI token for a specific constructor parameter.

### Signature

```typescript
@Inject(token: InjectionToken<any> | Function): ParameterDecorator
```

### Example

```typescript
import { Injectable } from '#core/decorators/injectable.decorator.js';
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

### When to Use

- When you need to inject a value that isn't a class (string, number, Symbol token)
- When multiple classes implement the same interface and you need to disambiguate
- When using factory or value providers with custom tokens

### Metadata Storage

Stored under `METADATA_KEYS.INJECT_TOKENS` on the constructor's prototype.

Retrieved via:

```typescript
import { getInjectTokens } from '#core/decorators/inject.decorator.js';

getInjectTokens(NotificationService.prototype);  // Map { 0 => MAIL_TOKEN }
```
