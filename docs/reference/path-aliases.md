# Path Aliases

TypeScript path aliases for clean imports, with dual resolution for type-checking and runtime.

## Two Systems

This project uses two alias systems that must stay in sync:

| System | File | Used By | Maps To |
|--------|------|---------|---------|
| TypeScript paths | `tsconfig.json` | `tsc` (type-checking, IDE) | `./src/*` |
| Node.js imports | `package.json` `"imports"` | Runtime (`node`) | `./dist/src/*` |

## TypeScript Paths (tsconfig.json)

```json
{
  "compilerOptions": {
    "paths": {
      "#/*": ["./src/*"],
      "#core/*": ["./src/app/core/*"],
      "#modules/*": ["./src/app/modules/*"],
      "#config/*": ["./src/app/config/*"],
      "#shared/*": ["./src/app/shared/*"]
    }
  }
}
```

## Node.js Imports (package.json)

```json
{
  "imports": {
    "#/*": "./dist/src/*",
    "#core/*": "./dist/src/app/core/*",
    "#modules/*": "./dist/src/app/modules/*",
    "#config/*": "./dist/src/app/config/*",
    "#shared/*": "./dist/src/app/shared/*"
  }
}
```

## Import Syntax

Always use the `#` prefix with `.js` extension:

```typescript
// Core
import { Module } from '#core/decorators/module.decorator.js';
import { Controller } from '#core/decorators/controller.decorator.js';
import { Injectable } from '#core/decorators/injectable.decorator.js';

// Config
import { ConfigService } from '#config/config.service.js';
import { PrismaService } from '#config/prisma.service.js';

// Shared
import { Public } from '#shared/decorators/public.decorator.js';
import { slugify } from '#shared/utils/string.utils.js';

// Modules
import { ProfileModule } from '#modules/profile/profile.module.js';
```

## Why Two Systems?

- **tsconfig paths** — TypeScript resolves these at compile time for type-checking and IDE support
- **package.json imports** — Node.js resolves these at runtime using the `node:` subpath imports spec
- They must map to the same logical paths but point to different roots (`src/` vs `dist/src/`)

## Adding a New Alias

1. Add to `tsconfig.json` `paths`:
   ```json
   "#features/*": ["./src/app/features/*"]
   ```

2. Add to `package.json` `imports`:
   ```json
   "#features/*": "./dist/src/app/features/*"
   ```

3. Use it:
   ```typescript
   import { Something } from '#features/something/something.js';
   ```

## Common Mistake

```typescript
// Wrong — missing .js extension
import { Module } from '#core/decorators/module.decorator';

// Correct
import { Module } from '#core/decorators/module.decorator.js';
```

The `.js` extension is required for Node.js ESM resolution, even though the source files are `.ts`.
