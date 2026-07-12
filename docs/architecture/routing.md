# Routing

## How Routes Are Resolved

Routes are built from the **module hierarchy** using each module's `static routePrefix`. The `ModuleRegistry` accumulates path prefixes as it processes modules depth-first.

### Path Accumulation

```
AppModule (no routePrefix)          → basePath = ''
  └── ProfileModule (routePrefix: 'profile')  → basePath = '/profile'
        ├── EditModule (routePrefix: 'edit')   → basePath = '/profile/edit'
        │   └── AdvancedModule (routePrefix: 'advanced')  → basePath = '/profile/edit/advanced'
        │       └── SectionsModule (routePrefix: 'sections')  → basePath = '/profile/edit/advanced/sections'
        └── SettingsModule (routePrefix: 'settings')  → basePath = '/profile/settings'
```

### Controller Paths Are Module-Relative

Controllers use `@Controller('/')` — the path is relative to their module's accumulated prefix:

```typescript
@Controller('/')       // Gets mounted at the module's full prefix
export class EditController {
  @Get()               // GET /profile/edit
  findAll() {}

  @Get(':id')          // GET /profile/edit/:id
  findOne() {}
}
```

### Final URL = moduleBasePath + controllerPath + routePath

| Module | moduleBasePath | controllerPath | routePath | Final URL |
|--------|---------------|---------------|-----------|-----------|
| ProfileModule | `/profile` | `/` | (GET) | `GET /profile` |
| EditModule | `/profile/edit` | `/` | (GET) | `GET /profile/edit` |
| EditModule | `/profile/edit` | `/` | `/:id` | `GET /profile/edit/:id` |
| AdvancedModule | `/profile/edit/advanced` | `/` | (GET) | `GET /profile/edit/advanced` |
| SectionsModule | `/profile/edit/advanced/sections` | `/` | (GET) | `GET /profile/edit/advanced/sections` |
| SettingsModule | `/profile/settings` | `/` | (GET) | `GET /profile/settings` |

## The `static getRoutes()` Pattern

Each generated module also has a `static getRoutes()` method that creates an Express `Router`. This is the secondary routing mechanism used for recursive sub-module mounting:

```typescript
export class ProfileModule {
  static getRoutes(app?: Express): Router {
    const router = Router();

    // Child page routes
    const editRouter = EditModule.getRoutes();
    router.use('/profile/edit', editRouter);

    const settingsRouter = SettingsModule.getRoutes();
    router.use('/profile/settings', settingsRouter);

    return router;
  }
}
```

## Express Router Integration

The `ModuleRegistry` registers routes on a shared Express `Router`:

```typescript
// main.ts
const router = express.Router();
const registry = createModuleRegistry(router, app);
await registry.registerModule(AppModule);
app.use('/', router);
```

Each controller's routes are registered using the appropriate HTTP method:

```typescript
// Registry internally does:
router.get('/profile', handler);
router.post('/profile', handler);
router.get('/profile/:id', handler);
```

## Adding Routes to a Controller

```typescript
import { Controller, Get, Post, Put, Delete, Param, Body, Query } from '#core/index.js';

@Controller('/')
export class UserController {
  @Get()                // GET /users
  findAll(@Query() query) {}

  @Get(':id')           // GET /users/:id
  findOne(@Param('id') id: string) {}

  @Post()               // POST /users
  create(@Body() body: CreateUserDto) {}

  @Put(':id')           // PUT /users/:id
  update(@Param('id') id: string, @Body() body: UpdateUserDto) {}

  @Delete(':id')        // DELETE /users/:id
  remove(@Param('id') id: string) {}
}
```

## Parameterized Routes

Express-style route parameters work with `@Param()`:

```typescript
@Get('users/:userId/posts/:postId')
getSpecificPost(
  @Param('userId') userId: string,
  @Param('postId') postId: string,
) {}
```
