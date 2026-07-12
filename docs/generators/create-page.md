# createPage

Adds a nested page at any depth within an existing module.

## Usage

```bash
npm run page:create -- <module> <page...>
```

The `<page...>` is a space-separated path of segments to create.

## Examples

```bash
# Add a single page to profile
npm run page:create -- profile settings

# Add a 2-level nested page
npm run page:create -- profile edit advanced

# Add a 3-level nested page
npm run page:create -- profile edit advanced sections
```

## How It Works

The tool resolves each path segment, creating intermediate directories and module files as needed. It works bottom-up:

1. Validates all parent directories exist
2. Creates each missing level with scaffolded files
3. Refreshes the leaf module and its parent (updates `pages` imports)
4. Prints the mounted route path

### Example: 3-level nesting

```bash
npm run page:create -- profile edit advanced sections
```

Creates:
```
modules/profile/pages/edit/pages/advanced/pages/sections/
├── sections.module.ts      # Leaf page
├── sections.controller.ts
├── sections.service.ts
└── sections.interface.ts
```

And updates:
- `advanced.module.ts` → adds `SectionsModule` to imports and `pages` map
- Parent modules get refreshed to reflect the new child

## Route Mounting

Each module's `routePrefix` is set to its directory name. The `ModuleRegistry` accumulates paths:

```
/profile                    → ProfileController
/profile/edit               → EditController
/profile/edit/advanced      → AdvancedController
/profile/edit/advanced/sections → SectionsController
```

## After Creation

Implement your business logic in the generated controller and service files. The route is automatically available — no manual registration needed (routes come from `ModuleRegistry` reading `static routePrefix`).

## Source

- `tools/createPage.ts` — main script
- `tools/utils/scaffold.ts` — `scaffoldModule()` function
- `tools/templates/page/` — template files for sub-pages
- `tools/templates/module/` — template files for top-level modules
