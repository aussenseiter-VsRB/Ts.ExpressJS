# Shared Module

Utility functions, constants, and custom decorators used across the application.

## Files

```
src/app/shared/
├── shared.module.ts              # @Module declaration
├── constants/app.constants.ts    # APP_CONSTANTS, HTTP_STATUS
├── utils/
│   ├── string.utils.ts           # slugify, capitalize, toPascalCase
│   ├── date.utils.ts             # nowIso, toIso, addDays
│   └── validation.utils.ts       # isEmpty, paginate
├── decorators/
│   ├── public.decorator.ts       # @Public()
│   ├── roles.decorator.ts        # @Roles()
│   └── current-user.decorator.ts # @CurrentUser()
├── interfaces/
│   └── api-response.interface.ts # ApiResponse, PaginatedResponse, ErrorResponse
└── index.ts                      # Barrel export
```

## Utilities

### String Utils

```typescript
import { slugify, capitalize, toPascalCase } from '#shared/utils/string.utils.js';

slugify('Hello World');    // "hello-world"
capitalize('hello');       // "Hello"
toPascalCase('hello-world'); // "HelloWorld"
```

### Date Utils

```typescript
import { nowIso, toIso, addDays } from '#shared/utils/date.utils.js';

nowIso();                   // "2026-07-12T10:30:00.000Z"
toIso('2026-01-01');        // "2026-01-01T00:00:00.000Z"
addDays(new Date(), 7);     // Date +7 days
```

### Validation Utils

```typescript
import { isEmpty, paginate } from '#shared/utils/validation.utils.js';

isEmpty(null);      // true
isEmpty('');        // true
isEmpty({});        // true
paginate(2, 20);    // { skip: 20, take: 20, page: 2, limit: 20 }
```

## Constants

```typescript
import { APP_CONSTANTS, HTTP_STATUS } from '#shared/constants/app.constants.js';

APP_CONSTANTS.API_PREFIX;      // "/api"
APP_CONSTANTS.DEFAULT_PAGE_SIZE; // 10
HTTP_STATUS.NOT_FOUND;          // 404
```

## Custom Decorators

### @Public()

Bypasses `AuthGuard` — marks a controller or method as publicly accessible.

```typescript
@Public()
@Get()
findAll() { ... }
```

### @Roles(...roles)

Sets required roles — checked by `RolesGuard`.

```typescript
@Roles('admin')
@Delete(':id')
remove(@Param('id') id: string) { ... }
```

### @CurrentUser()

Injects `req.user` into a handler parameter.

```typescript
@Get('me')
getProfile(@CurrentUser() user: User) {
  return user;
}
```

## Module Declaration

```typescript
@Module({
  imports: [],
  controllers: [],
  providers: [utils, APP_CONSTANTS, HTTP_STATUS],
  exports: [utils, APP_CONSTANTS, HTTP_STATUS],
})
export class SharedModule {}
```

## Interfaces

```typescript
// api-response.interface.ts
export interface ApiResponse<T = unknown> {
  data: T;
  message?: string;
  timestamp: string;
  path: string;
}

export interface PaginatedResponse<T = unknown> extends ApiResponse<T[]> {
  meta: PaginationMeta;
}

export interface ErrorResponse {
  statusCode: number;
  message: string;
  error: string;
  timestamp: string;
  path: string;
}
```
