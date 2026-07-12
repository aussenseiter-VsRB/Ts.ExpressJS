# Interceptors

Interceptors wrap the request-response cycle. They can transform the response, log timing, cache results, or modify the data flow. They implement the `NestInterceptor` interface.

## Interface

```typescript
interface NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any;
}

interface CallHandler {
  handle(): Promise<any>;  // Calls the next interceptor or the handler
}
```

Interceptors form a chain. Calling `next.handle()` passes control to the next interceptor (or the handler if it's the last one). Not calling it short-circuits the chain.

## Built-in Interceptors

### `TransformInterceptor`

Wraps every successful response in a standard envelope:

```typescript
// core/interceptors/transform.interceptor.ts
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any {
    const request = context.getRequest();
    return next.handle().then((data) => {
      return {
        data,
        message: 'success',
        timestamp: nowIso(),
        path: request.url,
      };
    });
  }
}
```

**Response format:**

```json
{
  "data": { "id": 1, "name": "John" },
  "message": "success",
  "timestamp": "2026-07-12T09:00:00.000Z",
  "path": "/users/1"
}
```

### `LoggingInterceptor`

Measures request duration and logs to console:

```typescript
// core/interceptors/logging.interceptor.ts
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any {
    const now = Date.now();
    const request = context.getRequest();
    return next.handle().then(
      (result) => {
        const took = Date.now() - now;
        console.log(`[${request.method}] ${request.url} -> ${took}ms`);
        return result;
      },
      (err) => {
        const took = Date.now() - now;
        console.error(`[${request.method}] ${request.url} -> ${took}ms (error)`);
        throw err;
      },
    );
  }
}
```

**Console output:**

```
[GET] /users -> 3ms
[POST] /users -> 12ms
[GET] /users/1 -> 1ms (error)
```

## Usage

### Apply to a Single Method

```typescript
@UseInterceptors(LoggingInterceptor)
@Get()
findAll() {}
```

### Apply to an Entire Controller

```typescript
@UseInterceptors(LoggingInterceptor, TransformInterceptor)
@Controller('/users')
export class UserController {
  @Get()
  findAll() {}   // Logged AND wrapped in envelope

  @Get(':id')
  findOne() {}   // Logged AND wrapped in envelope
}
```

### Combine Multiple Interceptors

When applied at class + method level, they form a chain (class-level wraps method-level):

```typescript
@UseInterceptors(LoggingInterceptor)     // Outer wrapper
@Controller('/users')
export class UserController {
  @UseInterceptors(TransformInterceptor) // Inner wrapper
  @Get()
  findAll() {}
}
```

Execution:
1. `LoggingInterceptor` enters, calls `next.handle()`
2. `TransformInterceptor` enters, calls `next.handle()`
3. Handler runs, returns data
4. `TransformInterceptor` wraps data → `{ data, message, timestamp, path }`
5. `LoggingInterceptor` logs timing, returns the wrapped result

## Creating Custom Interceptors

### Cache Interceptor

```typescript
import { NestInterceptor, ExecutionContext, CallHandler } from '#core/interfaces.js';

export class CacheInterceptor implements NestInterceptor {
  private cache = new Map<string, any>();

  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any {
    const request = context.getRequest();
    const key = `${request.method}:${request.url}`;

    if (this.cache.has(key)) {
      return this.cache.get(key);
    }

    return next.handle().then((result) => {
      this.cache.set(key, result);
      return result;
    });
  }
}
```

### Timeout Interceptor

```typescript
import { NestInterceptor, ExecutionContext, CallHandler } from '#core/interfaces.js';

export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly timeout = 5000) {}

  intercept(context: ExecutionContext, next: CallHandler): Promise<any> | any {
    return Promise.race([
      next.handle(),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), this.timeout)
      ),
    ]);
  }
}
```

## Execution Order

```
Class-level interceptors (in order)
  └── Method-level interceptors (in order)
       └── Controller handler
```

The chain is built inside-out: the last interceptor registered is the outermost wrapper.

## See Also

- [Guards](guards.md) — Run before interceptors
- [Pipes](pipes.md) — Run before interceptors
- [Filters](filters.md) — Run on errors thrown by interceptors
