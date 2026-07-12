# HTTP Method Decorators

## Available Methods

| Decorator | HTTP Method | Example |
|-----------|-------------|---------|
| `@Get(path?)` | GET | `@Get()`, `@Get(':id')`, `@Get('users/:userId/posts')` |
| `@Post(path?)` | POST | `@Post()`, `@Post('login')` |
| `@Put(path?)` | PUT | `@Put(':id')` |
| `@Delete(path?)` | DELETE | `@Delete(':id')` |
| `@Patch(path?)` | PATCH | `@Patch(':id')` |
| `@Options(path?)` | OPTIONS | `@Options()` |
| `@Head(path?)` | HEAD | `@Head()` |

## Usage

All decorators accept an optional `path` parameter (default: `''`).

```typescript
import { Controller, Get, Post, Put, Delete } from '#core/index.js';

@Controller('/articles')
export class ArticleController {

  @Get()                    // GET /articles
  findAll() {}

  @Get('featured')          // GET /articles/featured
  findFeatured() {}

  @Get(':id')               // GET /articles/:id
  findOne() {}

  @Post()                   // POST /articles
  create() {}

  @Put(':id')               // PUT /articles/:id
  update() {}

  @Patch(':id')             // PATCH /articles/:id
  patch() {}

  @Delete(':id')            // DELETE /articles/:id
  remove() {}
}
```

## Path Syntax

Paths use Express-style routing:

```typescript
// Static segments
@Get('health')           // GET /articles/health

// Route parameters
@Get(':id')              // GET /articles/:id

// Nested parameters
@Get(':id/comments')     // GET /articles/:id/comments
@Get(':id/comments/:commentId')  // GET /articles/:id/comments/:commentId

// Multiple parameters in one path
@Get('users/:userId/articles/:articleId')
```

## Multiple Routes per Controller

A single controller can have unlimited route methods. They all share the controller's base path:

```typescript
@Controller('/admin/dashboard')
export class DashboardController {
  @Get()                          // GET /admin/dashboard
  overview() {}

  @Get('analytics')               // GET /admin/dashboard/analytics
  analytics() {}

  @Get('analytics/:period')       // GET /admin/dashboard/analytics/weekly
  analyticsForPeriod() {}

  @Post('reports')                // POST /admin/dashboard/reports
  generateReport() {}

  @Delete('cache')                // DELETE /admin/dashboard/cache
  clearCache() {}
}
```

## Metadata Storage

Route metadata is stored under `METADATA_KEYS.ROUTE_METHOD` on the controller's constructor function:

```typescript
interface RouteMetadata {
  method: 'get' | 'post' | 'put' | 'delete' | 'patch' | 'options' | 'head';
  path: string;
  methodName: string | symbol;
}
```

Retrieved via:

```typescript
import { getControllerRoutes, getAllRoutes } from '#core/decorators/method.decorators.js';

getControllerRoutes(ArticleController);   // Own routes only
getAllRoutes(ArticleController);           // Includes inherited routes
```
