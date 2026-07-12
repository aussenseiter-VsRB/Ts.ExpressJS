# Middleware Pipeline

## Execution Order

The middleware pipeline executes in a strict order for every request:

```
┌─────────────────────────────────────────────────────────────┐
│                        REQUEST IN                           │
└─────────────────────────────────┬───────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────┐
│  1. GUARDS                                                 │
│     Class-level @UseGuards → Method-level @UseGuards       │
│     Each guard: canActivate(context) → boolean              │
│     Return false or throw → request rejected (401/403)      │
└─────────────────────────────────┬───────────────────────────┘
                                  │ (allowed)
                                  ▼
┌─────────────────────────────────────────────────────────────┐
│  2. ARGUMENT EXTRACTION                                    │
│     @Param, @Body, @Query, @CurrentUser, etc.              │
│     Each parameter mapped from req/res                      │
└─────────────────────────────────┬───────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────┐
│  3. PIPES                                                  │
│     Class-level @UsePipes → Method-level @UsePipes         │
│     Each pipe: transform(value, metadata) → transformed     │
│     Pipe runs on EACH parameter individually                │
└─────────────────────────────────┬───────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────┐
│  4. INTERCEPTORS                                           │
│     Class-level → Method-level (outside-in wrapping)        │
│     Each interceptor: intercept(context, next) → result     │
│     CallHandler.handle() calls the next interceptor or      │
│     the actual handler                                      │
└─────────────────────────────────┬───────────────────────────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────┐
│  5. CONTROLLER HANDLER                                     │
│     The actual @Get/@Post method executes                   │
│     Returns a value → sent as JSON                          │
└─────────────────────────────────┬───────────────────────────┘
                                  │
                    ┌─────────────┴─────────────┐
                    │                           │
                    ▼                           ▼
              ┌──────────┐              ┌──────────────┐
              │ SUCCESS  │              │   ERROR      │
              │ Response │              │              │
              └──────────┘              │  6. FILTERS  │
                                        │  @UseFilters │
                                        │  catch(err)  │
                                        └──────────────┘
```

## Interface Contracts

### Guard

```typescript
interface CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean>;
}
```

### Interceptor

```typescript
interface NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any;
}

interface CallHandler {
  handle(): Promise<any>;
}
```

### Pipe

```typescript
interface PipeTransform<T = any, R = any> {
  transform(value: T, metadata: ArgumentMetadata): R | Promise<R>;
}

interface ArgumentMetadata {
  type: 'body' | 'query' | 'param' | 'custom';
  metatype?: Function;
  data?: string;
}
```

### Exception Filter

```typescript
interface ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): any;
}
```

## Class-Level vs Method-Level

When multiple levels are used, the pipeline runs class-level decorators first:

```typescript
@UseGuards(AuthGuard)          // Runs first
@UseInterceptors(Logging)     // Wraps outer
@Controller('/users')
export class UserController {

  @UseGuards(RolesGuard)      // Runs after AuthGuard
  @UseInterceptors(Transform) // Wraps inner
  @Get('admin')
  adminEndpoint() {}
}
```

Execution order for `adminEndpoint`:
1. `AuthGuard.canActivate()` (class-level)
2. `RolesGuard.canActivate()` (method-level)
3. `LoggingInterceptor.intercept()` (class-level, outer)
4. `TransformInterceptor.intercept()` (method-level, inner)
5. `adminEndpoint()` handler

## Error Handling

Errors at any stage are caught and routed through filters:

```typescript
// If a guard throws:
throw new UnauthorizedException('No token');
// → HttpExceptionFilter catches → 401 response

// If a pipe throws:
throw new BadRequestException('Invalid email');
// → HttpExceptionFilter catches → 400 response

// If the handler throws:
throw new NotFoundException('User not found');
// → HttpExceptionFilter catches → 404 response
```

If no filters are attached, errors propagate to Express's error middleware in `main.ts`.

## See Also

- [Guards](guards.md)
- [Interceptors](interceptors.md)
- [Pipes](pipes.md)
- [Filters](filters.md)
