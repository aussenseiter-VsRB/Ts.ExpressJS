# Guards

Guards run before the controller handler and decide whether the request should proceed. They implement the `CanActivate` interface.

## Interface

```typescript
interface CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean>;
}
```

The `ExecutionContext` provides:

```typescript
context.getRequest();   // Express req object
context.getResponse();  // Express res object
context.getClass();     // The controller class
context.getHandler();   // The route handler function
```

## Built-in Guards

### `AuthGuard`

Checks if a request is authenticated. Reads `@Public()` metadata to skip auth.

```typescript
// core/guards/auth.guard.ts
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();

    // Skip if @Public() is set
    if (isPublic(controller) || isPublic(controller.prototype, handler.name)) {
      return true;
    }

    const request = context.getRequest();
    if (!request.user) {
      throw new UnauthorizedException('Authentication required');
    }
    return true;
  }
}
```

**Behavior:**
- `@Public()` on method → allows through (no auth check)
- `@Public()` on controller class → all methods allowed through
- No `request.user` → throws `UnauthorizedException` (401)
- `request.user` exists → allows through

### `RolesGuard`

Checks if the user has the required roles. Reads `@Roles()` metadata.

```typescript
// core/guards/roles.guard.ts
export class RolesGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const handler = context.getHandler();
    const controller = context.getClass();

    const roles = getRoles(controller) || getRoles(controller.prototype, handler.name);
    if (!roles || roles.length === 0) {
      return true;  // No roles required
    }

    const request = context.getRequest();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const userRoles: string[] = Array.isArray(user.roles) ? user.roles : [];
    const hasRole = roles.some((role) => userRoles.includes(role));
    if (!hasRole) {
      throw new ForbiddenException(`Requires one of roles: ${roles.join(', ')}`);
    }
    return true;
  }
}
```

**Behavior:**
- No `@Roles()` set → allows through
- `@Roles('admin')` and user has `admin` → allows through
- `@Roles('admin')` and user lacks role → throws `ForbiddenException` (403)
- User not authenticated → throws `ForbiddenException` (403)

## Usage

### Apply to a Single Method

```typescript
import { Controller, Get, UseGuards } from '#core/index.js';
import { AuthGuard } from '#core/guards/auth.guard.js';

@Controller('/users')
export class UserController {
  @UseGuards(AuthGuard)
  @Get('profile')
  getProfile() {}   // Requires authentication
}
```

### Apply to an Entire Controller

```typescript
@UseGuards(AuthGuard)
@Controller('/admin')
export class AdminController {
  @Get('dashboard')
  dashboard() {}    // Requires authentication

  @Get('settings')
  settings() {}     // Also requires authentication
}
```

### Combine Multiple Guards

```typescript
import { AuthGuard } from '#core/guards/auth.guard.js';
import { RolesGuard } from '#core/guards/roles.guard.js';

@UseGuards(AuthGuard, RolesGuard)  // AuthGuard runs first, then RolesGuard
@Controller('/admin')
export class AdminController {}
```

### Skip Auth with `@Public()`

```typescript
import { Public } from '#shared/decorators/public.decorator.js';

@UseGuards(AuthGuard)
@Controller('/users')
export class UserController {
  @Public()
  @Get()
  findAll() {}        // No auth needed

  @Get(':id')
  findOne() {}        // Auth required

  @Public()
  @Get('health')
  healthCheck() {}    // No auth needed
}
```

## Creating Custom Guards

```typescript
import { CanActivate, ExecutionContext } from '#core/interfaces.js';

export class ApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.getRequest();
    const apiKey = request.headers['x-api-key'];

    if (apiKey !== process.env.API_KEY) {
      throw new ForbiddenException('Invalid API key');
    }
    return true;
  }
}

// Usage
@UseGuards(ApiKeyGuard)
@Controller('/internal')
export class InternalController {}
```

## Exception Types

| Guard | Exception | Status Code |
|-------|-----------|-------------|
| `AuthGuard` | `UnauthorizedException` | 401 |
| `RolesGuard` | `ForbiddenException` | 403 |
| Custom guards | Your choice | Any |
