# Core Module

Global providers for the middleware pipeline — guards, interceptors, pipes, and filters.

## Files

```
src/app/core/
├── core.module.ts          # @Module declaration
├── guards/                 # AuthGuard, RolesGuard
├── interceptors/           # LoggingInterceptor, TransformInterceptor
├── pipes/                  # ValidationPipe, TransformPipe
├── filters/                # HttpExceptionFilter
├── exceptions/             # HttpException + built-in HTTP exceptions
├── middleware/             # RequestLoggingMiddleware
└── index.ts                # Barrel export
```

## Providers

| Provider | Purpose |
|----------|---------|
| `ConfigService` | Re-exported for convenience (from ConfigModule) |
| `AuthGuard` | Checks `req.user` — rejects with 401 unless `@Public()` |
| `RolesGuard` | Checks `@Roles()` metadata against `req.user.roles` |
| `LoggingInterceptor` | Logs request/response timing |
| `TransformInterceptor` | Wraps response in `{ data, message, timestamp, path }` |
| `ValidationPipe` | Validates DTOs via `class-validator` |
| `HttpExceptionFilter` | Catches `HttpException` and returns structured error JSON |

## Module Declaration

```typescript
@Module({
  imports: [],
  controllers: [],
  providers: [
    ConfigService,
    ValidationPipe,
    LoggingInterceptor,
    TransformInterceptor,
    HttpExceptionFilter,
    AuthGuard,
    RolesGuard,
  ],
  exports: [
    ConfigService,
    ValidationPipe,
    LoggingInterceptor,
    TransformInterceptor,
    HttpExceptionFilter,
    AuthGuard,
    RolesGuard,
  ],
})
export class CoreModule {}
```

## Usage

Apply at controller or method level:

```typescript
@UseGuards(AuthGuard)
@UseInterceptors(LoggingInterceptor, TransformInterceptor)
@Controller('/users')
export class UserController { ... }
```

Or globally via the root `AppModule`:

```typescript
@Module({
  imports: [CoreModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

## Pipeline Order

Guards → Arg Extraction → Pipes → Interceptors → Handler → Filters (on error)

See [Middleware Pipeline](../middleware-pipeline/) for details.
