# Metadata Decorators

## `@Public()`

Class or method decorator that marks a route as publicly accessible. When `AuthGuard` is applied, it checks for `@Public()` and skips authentication if found.

### Source

`shared/decorators/public.decorator.ts`

### Usage

```typescript
import { Public } from '#shared/decorators/public.decorator.js';
import { UseGuards } from '#core/index.js';
import { AuthGuard } from '#core/guards/auth.guard.js';

// Method-level: only this route is public
@Controller('/users')
export class UserController {
  @Public()
  @Get()
  findAll() {}   // Anyone can access

  @UseGuards(AuthGuard)
  @Get(':id')
  findOne() {}   // Requires authentication
}

// Class-level: entire controller is public
@Public()
@Controller('/health')
export class HealthController {
  @Get()
  check() {}     // Anyone can access

  @Get('detail')
  detailedCheck() {}  // Anyone can access
}
```

### How It Works

The `AuthGuard` reads the `@Public()` metadata before checking `request.user`:

```typescript
// AuthGuard.canActivate()
const handler = context.getHandler();
const controller = context.getClass();

if (isPublic(controller) || isPublic(controller.prototype, handler.name)) {
  return true;  // Skip auth
}

if (!request.user) {
  throw new UnauthorizedException('Authentication required');
}
```

### Metadata Storage

Stored under `PUBLIC_KEY` symbol as `true`. Retrieved via:

```typescript
import { isPublic } from '#shared/decorators/public.decorator.js';

isPublic(UserController);                        // Class-level check
isPublic(UserController.prototype, 'findAll');   // Method-level check
```

---

## `@Roles(...roles)`

Class or method decorator that specifies required roles. The `RolesGuard` reads this metadata and checks `request.user.roles`.

### Source

`shared/decorators/roles.decorator.ts`

### Usage

```typescript
import { Roles } from '#shared/decorators/roles.decorator.js';
import { UseGuards } from '#core/index.js';
import { AuthGuard } from '#core/guards/auth.guard.js';
import { RolesGuard } from '#core/guards/roles.guard.js';

@Controller('/admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
export class AdminController {
  @Get()
  getDashboard() {}   // Requires 'admin' role

  @Roles('super-admin')
  @Delete(':id')
  deleteUser() {}     // Requires 'super-admin' role (overrides class-level)
}

// Multiple roles (user needs ANY of these)
@Controller('/moderation')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin', 'moderator')
export class ModerationController {
  @Get()
  getReports() {}     // Requires 'admin' OR 'moderator'
}
```

### How It Works

The `RolesGuard` reads the metadata and checks the user's roles array:

```typescript
// RolesGuard.canActivate()
const roles = getRoles(controller) || getRoles(controller.prototype, handler.name);

if (!roles || roles.length === 0) {
  return true;  // No roles required
}

const userRoles: string[] = user.roles || [];
const hasRole = roles.some((role) => userRoles.includes(role));

if (!hasRole) {
  throw new ForbiddenException(`Requires one of roles: ${roles.join(', ')}`);
}
```

### Metadata Storage

Stored under `ROLES_KEY` symbol as `string[]`. Retrieved via:

```typescript
import { getRoles } from '#shared/decorators/roles.decorator.js';

getRoles(AdminController);                        // ['admin']
getRoles(AdminController.prototype, 'deleteUser'); // ['super-admin']
```

---

## Decorator Ordering

When combining multiple decorators, order matters. TypeScript applies decorators bottom-up (innermost first):

```typescript
// ✅ Correct — @Public() is applied first, then @Get()
@Public()
@Get()
findAll() {}

// ✅ Correct — @Roles() applied first, then @UseGuards()
@Roles('admin')
@UseGuards(AuthGuard, RolesGuard)
@Get('sensitive')
getSensitiveData() {}

// ❌ Wrong — @Get() would override the route registration
@Get()
@Public()
findAll() {}
```

**Rule of thumb**: Route decorators (`@Get`, `@Post`, etc.) go closest to the method. Metadata decorators (`@Public`, `@Roles`) go above them.
