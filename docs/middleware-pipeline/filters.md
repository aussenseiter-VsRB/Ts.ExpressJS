# Exception Filters

Filters catch exceptions thrown anywhere in the pipeline (guards, pipes, interceptors, or handlers) and format the error response. They implement the `ExceptionFilter` interface.

## Interface

```typescript
interface ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): any;
}

interface ArgumentsHost {
  getRequest(): any;
  getResponse(): any;
  getType(): 'http' | 'ws' | 'graphql';
  switchToHttp(): { getRequest(): any; getResponse(): any };
}
```

## Built-in Filter

### `HttpExceptionFilter`

Catches all exceptions and formats them into consistent error responses:

```typescript
// core/filters/http-exception.filter.ts
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    if (exception instanceof HttpException) {
      response.status(exception.statusCode).json({
        statusCode: exception.statusCode,
        message: exception.message,
        error: exception.error,
        timestamp: nowIso(),
        path: request.url,
      });
      return;
    }

    // Unknown error → 500
    response.status(500).json({
      statusCode: 500,
      message: exception?.message || 'Internal server error',
      error: 'Internal Server Error',
      timestamp: nowIso(),
      path: request.url,
    });
  }
}
```

**Response format:**

```json
{
  "statusCode": 404,
  "message": "User not found",
  "error": "Not Found",
  "timestamp": "2026-07-12T09:00:00.000Z",
  "path": "/users/999"
}
```

## Exception Hierarchy

All exceptions extend `HttpException`:

```
Error
└── HttpException (base)
    ├── BadRequestException         (400)
    ├── UnauthorizedException       (401)
    ├── ForbiddenException          (403)
    ├── NotFoundException           (404)
    ├── ConflictException           (409)
    └── InternalServerErrorException (500)
```

### `HttpException(statusCode, message, error?)`

Base class:

```typescript
export class HttpException extends Error {
  readonly statusCode: number;
  readonly error?: string;

  constructor(statusCode: number, message: string, error?: string) {
    super(message);
    this.statusCode = statusCode;
    this.error = error;
  }
}
```

### Subclasses with Default Messages

| Exception | Status | Default Message |
|-----------|--------|-----------------|
| `BadRequestException` | 400 | `'Bad Request'` |
| `UnauthorizedException` | 401 | `'Unauthorized'` |
| `ForbiddenException` | 403 | `'Forbidden'` |
| `NotFoundException` | 404 | `'Not Found'` |
| `ConflictException` | 409 | `'Conflict'` |
| `InternalServerErrorException` | 500 | `'Internal Server Error'` |

### Usage

```typescript
import { NotFoundException, BadRequestException } from '#core/index.js';

@Injectable()
export class UserService {
  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }

  async create(data: CreateUserDto) {
    if (!data.email) {
      throw new BadRequestException('Email is required');
    }
    // ...
  }
}
```

## Usage

### Apply to a Single Method

```typescript
@UseFilters(HttpExceptionFilter)
@Get(':id')
findOne(@Param('id') id: string) {}
```

### Apply to an Entire Controller

```typescript
@UseFilters(HttpExceptionFilter)
@Controller('/users')
export class UserController {}
```

### Global Application

The `HttpExceptionFilter` is registered in `CoreModule` and also used as Express's global error handler in `main.ts`:

```typescript
// main.ts — catches any errors not handled by filters
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof HttpException) {
    res.status(err.statusCode).json({
      statusCode: err.statusCode,
      message: err.message,
      error: err.error,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }
  res.status(500).json({
    statusCode: 500,
    message: err instanceof Error ? err.message : 'Internal server error',
    error: 'Internal Server Error',
    timestamp: new Date().toISOString(),
    path: req.url,
  });
});
```

## Creating Custom Filters

```typescript
import { ExceptionFilter, ArgumentsHost } from '#core/interfaces.js';

export class CustomExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost): void {
    const response = host.getResponse();
    const request = host.getRequest();

    // Custom logging
    console.error(`[CustomFilter] ${request.method} ${request.url}:`, exception);

    // Custom response format
    response.status(500).json({
      success: false,
      error: {
        type: exception.constructor.name,
        message: exception.message,
        stack: process.env.NODE_ENV === 'development' ? exception.stack : undefined,
      },
      timestamp: new Date().toISOString(),
    });
  }
}
```

## When Filters Run

Filters only catch errors thrown **during handler execution** (the interceptor/handler stage). Errors thrown by guards or pipes are caught by Express's error middleware instead, unless the filter is applied at the class level.

In practice, the global error handler in `main.ts` serves as a catch-all for all pipeline errors.

## See Also

- [Guards](guards.md) — Can throw `UnauthorizedException`, `ForbiddenException`
- [Pipes](pipes.md) — Can throw `BadRequestException`
- [Interceptors](interceptors.md) — Can throw any exception
