# Templates

EJS-like templates used by generators to scaffold module and page files.

## Template Engine

Located at `tools/utils/template.ts`. Supports:

| Syntax | Description |
|--------|-------------|
| `{{ var }}` | Replace with variable value |
| `{{{ var }}}` | Raw value (no escaping) |
| `{{#each items}}...{{/each}}` | Repeat block for comma-separated list |
| `{{ this }}` | Current item in `each` block |
| `{{ this \| pascal }}` | PascalCase of current item |

## Template Sets

Two sets of templates exist — one for top-level modules, one for nested pages:

```
tools/templates/
├── module/           # Top-level modules (route prefix = module name)
│   ├── module.ts.template
│   ├── controller.ts.template
│   ├── service.ts.template
│   └── interface.ts.template
└── page/             # Nested pages (route prefix = page name)
    ├── module.ts.template
    ├── controller.ts.template
    ├── service.ts.template
    └── interface.ts.template
```

## Template Variables

| Variable | Example | Description |
|----------|---------|-------------|
| `name` | `profile` | Module/page name (kebab/lowercase) |
| `Name` | `Profile` | PascalCase name |
| `route` | `profile` | Route prefix (same as name) |
| `ModuleName` | `ProfileModule` | Full module class name |
| `ControllerName` | `ProfileController` | Full controller class name |
| `ServiceName` | `ProfileService` | Full service class name |
| `serviceVar` | `profile` | camelCase service variable name |
| `pages` | `edit,settings` | Comma-separated child page names |

## Module Template (module.ts.template)

```typescript
import { Router, type Express } from 'express';
import { Module } from '#core/decorators/module.decorator.js';
import { {{ ControllerName }} } from './{{ name }}.controller.js';
import { {{ ServiceName }} } from './{{ name }}.service.js';
{{#each pages}}
import { {{ this | pascal }}Module } from './pages/{{ this }}/{{ this }}.module.js';
{{/each}}

@Module({
  imports: [{{#each pages}}{{ this | pascal }}Module, {{/each}}],
  controllers: [{{ ControllerName }}],
  providers: [{{ ServiceName }}],
  exports: [{{ ServiceName }}],
})
export class {{ ModuleName }} {
  static readonly routePrefix = '{{ route }}';

  static readonly pages: Record<string, any> = {
    {{#each pages}}{{ this }}: {{ this | pascal }}Module,
    {{/each}}
  };

  static getRoutes(_app?: Express): Router {
    const router = Router();
    // ...route definitions
    return router;
  }
}
```

## Controller Template (controller.ts.template)

```typescript
import { Controller } from '#core/decorators/controller.decorator.js';
import { Get, Post, Put, Delete, Patch } from '#core/decorators/method.decorators.js';
import { Param, Body, Query } from '#core/decorators/param.decorators.js';
import { {{ ServiceName }} } from './{{ name }}.service.js';

@Controller('/')
export class {{ ControllerName }} {
  constructor(private readonly {{ serviceVar }}: {{ ServiceName }}) {}

  @Get()
  findAll(@Query() query: Record<string, unknown>) {
    return this.{{ serviceVar }}.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.{{ serviceVar }}.findOne(id);
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.{{ serviceVar }}.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: Record<string, unknown>) {
    return this.{{ serviceVar }}.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.{{ serviceVar }}.delete(id);
  }
}
```

## Module vs Page Templates

The only difference between `module/` and `page/` templates:

| Aspect | Module | Page |
|--------|--------|------|
| Root route | `router.get('/{{ route }}', ...)` | `router.get('/', ...)` |
| Child mount | `router.use('/{{ route }}/{{ this }}', ...)` | `router.use('/{{ this }}', ...)` |
| Message | `'module root'` | `'page root'` |

Top-level modules use the module name in the root route; sub-pages mount at `/` since the registry already includes the parent path.

## Customizing Templates

Edit the `.template` files in `tools/templates/module/` or `tools/templates/page/`. The template engine processes them on each generator run.

## Source

- `tools/utils/template.ts` — template engine (`render()`)
- `tools/utils/scaffold.ts` — `scaffoldModule()` reads and renders templates
