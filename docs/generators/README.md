# Generators

CLI tools for scaffolding and removing modules and pages. All tools run via `tsx` (TypeScript execution) and use a minimal EJS-like template engine.

## Commands

| Command | Description |
|---------|-------------|
| `npm run module:create -- <name> [--pages=edit,settings]` | Create a module with optional top-level pages |
| `npm run page:create -- <module> <page...>` | Add a nested page at any depth |
| `npm run module:delete -- <name>` | Remove a module and all nested pages |
| `npm run page:delete -- <module> <page...>` | Remove a page and refresh its parent |

## Directory Structure

Generators create files under `src/app/modules/`:

```
src/app/modules/
└── <name>/
    ├── <name>.module.ts
    ├── <name>.controller.ts
    ├── <name>.service.ts
    ├── <name>.interface.ts
    └── pages/
        └── <page>/
            ├── <page>.module.ts
            ├── <page>.controller.ts
            ├── <page>.service.ts
            ├── <page>.interface.ts
            └── pages/
                └── ...
```

## Recursive Nesting

Pages can nest to arbitrary depth:

```bash
# Creates: profile → edit → advanced → sections (3 levels deep)
npm run page:create -- profile edit advanced sections
```

Result:
```
modules/profile/
├── profile.module.ts          # imports EditModule, pages: { edit: EditModule }
└── pages/edit/
    ├── edit.module.ts         # imports AdvancedModule, pages: { advanced: AdvancedModule }
    └── pages/advanced/
        ├── advanced.module.ts # imports SectionsModule, pages: { sections: SectionsModule }
        └── pages/sections/
            └── sections.module.ts  # leaf page
```

## Generated Files

Each module/page gets 4 files from templates:

| File | Purpose |
|------|---------|
| `*.module.ts` | `@Module` decorator with imports, controllers, providers, exports. Includes `static routePrefix` and `static getRoutes()`. |
| `*.controller.ts` | `@Controller('/')` with CRUD stubs (GET, POST, PUT, DELETE) |
| `*.service.ts` | `@Injectable()` with stub methods (findAll, findOne, create, update, delete) |
| `*.interface.ts` | Entity, Query, Create/Update DTO interfaces |

## Important Notes

- Use `--` separator when running via npm: `npm run module:create -- <name>`
- Generators use `writeFileSafe()` — existing files are **skipped**, not overwritten
- After creating, you must manually import the new module into `AppModule`
- Module routes use `@Controller('/')` — the registry builds the full path from `routePrefix`
