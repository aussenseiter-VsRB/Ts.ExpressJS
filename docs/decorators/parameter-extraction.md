# Parameter Extraction Decorators

## Available Decorators

| Decorator | Extracts | Source |
|-----------|----------|--------|
| `@Param(key?)` | Route parameter from `req.params[key]` | `core/decorators/param.decorators.ts` |
| `@Body()` | Request body from `req.body` | `core/decorators/param.decorators.ts` |
| `@Query()` | Query string from `req.query` | `core/decorators/param.decorators.ts` |
| `@Headers()` | Request headers from `req.headers` | `core/decorators/param.decorators.ts` |
| `@Req()` | Full Express `req` object | `core/decorators/param.decorators.ts` |
| `@Res()` | Full Express `res` object | `core/decorators/param.decorators.ts` |
| `@Next()` | Express `next` function | `core/decorators/param.decorators.ts` |
| `@Ip()` | Client IP from `req.ip` | `core/decorators/param.decorators.ts` |
| `@Host()` | Hostname from `req.hostname` | `core/decorators/param.decorators.ts` |
| `@Protocol()` | Protocol from `req.protocol` | `core/decorators/param.decorators.ts` |
| `@OriginalUrl()` | Original URL from `req.originalUrl` | `core/decorators/param.decorators.ts` |
| `@Cookies()` | Cookies from `req.cookies` | `core/decorators/param.decorators.ts` |
| `@CurrentUser()` | Authenticated user from `req.user` | `shared/decorators/current-user.decorator.ts` |

## Usage Examples

### `@Param(key?)`

```typescript
// Single param
@Get(':id')
findOne(@Param('id') id: string) {}

// Multiple params
@Get('users/:userId/posts/:postId')
getPost(
  @Param('userId') userId: string,
  @Param('postId') postId: string,
) {}

// All params (no key)
@Get(':id')
findOne(@Param() params: { id: string }) {}
```

### `@Body()`

```typescript
@Post()
create(@Body() body: CreateUserDto) {}

@Put(':id')
update(
  @Param('id') id: string,
  @Body() body: UpdateUserDto,
) {}
```

### `@Query()`

```typescript
// All query params
@Get()
findAll(@Query() query: Record<string, unknown>) {}

// With typed interface
@Get()
findAll(@Query() query: { page?: string; limit?: string }) {}
```

### `@CurrentUser()`

Extracts the authenticated user from `req.user` (set by auth middleware/guard):

```typescript
import { CurrentUser } from '#shared/decorators/current-user.decorator.js';

@Get('profile')
getProfile(@CurrentUser() user: User) {
  return user;
}

@Get('dashboard')
getDashboard(
  @CurrentUser() user: User,
  @Query() query: DashboardQuery,
) {}
```

### `@Req()` and `@Res()`

For when you need full Express objects:

```typescript
@Get('stream')
streamData(@Req() req: Request, @Res() res: Response) {
  res.setHeader('Content-Type', 'text/event-stream');
  // ... streaming logic
}
```

### `@Headers()`

```typescript
@Get('device')
getDevice(@Headers() headers: Record<string, string>) {
  const userAgent = headers['user-agent'];
}
```

### `@Cookies()`

```typescript
@Get('session')
getSession(@Cookies() cookies: Record<string, string>) {
  const sessionId = cookies['session_id'];
}
```

## Combining Multiple Decorators

Parameters are extracted in order and passed to the handler:

```typescript
@Put(':id')
update(
  @Param('id') id: string,           // req.params.id
  @Body() body: UpdateUserDto,       // req.body
  @Query() query: { version: string }, // req.query
  @CurrentUser() user: User,         // req.user
  @Headers() headers: Record<string, string>,  // req.headers
) {
  // All parameters available
}
```

## Metadata Storage

Parameter metadata is stored under `METADATA_KEYS.PARAM_TYPES`:

```typescript
interface ParamMetadata {
  type: 'param' | 'body' | 'query' | 'headers' | 'req' | 'res' | 'next' |
        'ip' | 'host' | 'protocol' | 'originalUrl' | 'cookies';
  key?: string;      // For @Param(key)
  index: number;     // Parameter position in the method signature
}
```

Retrieved via:

```typescript
import { getParamMetadata } from '#core/decorators/param.decorators.js';

getParamMetadata(ArticleController.prototype, 'findOne');
// [{ type: 'param', key: 'id', index: 0 }]
```
