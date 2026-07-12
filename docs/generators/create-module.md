# createModule

Scaffolds a new feature module with optional top-level pages.

## Usage

```bash
npm run module:create -- <name> [--pages=page1,page2]
```

## Examples

```bash
# Basic module (no pages)
npm run module:create -- users

# Module with pages
npm run module:create -- profile --pages=edit,settings

# Module with multiple pages
npm run module:create -- admin --pages=dashboard,settings,reports
```

## What Gets Created

For `npm run module:create -- profile --pages=edit,settings`:

```
src/app/modules/profile/
├── profile.module.ts
├── profile.controller.ts
├── profile.service.ts
├── profile.interface.ts
├── pages/
│   ├── edit/
│   │   ├── edit.module.ts
│   │   ├── edit.controller.ts
│   │   ├── edit.service.ts
│   │   ├── edit.interface.ts
│   │   └── pages/            # Empty, ready for sub-pages
│   └── settings/
│       ├── settings.module.ts
│       ├── settings.controller.ts
│       ├── settings.service.ts
│       ├── settings.interface.ts
│       └── pages/            # Empty, ready for sub-pages
```

## After Creation

1. Import the module into `src/app/app.module.ts`:

```typescript
import { ProfileModule } from '#modules/profile/profile.module.js';

@Module({
  imports: [
    // ...existing imports
    ProfileModule,
  ],
})
export class AppModule {}
```

2. Implement your business logic in the generated service and controller.

## Source

- `tools/createModule.ts` — main script
- `tools/utils/scaffold.ts` — `scaffoldModule()` function
- `tools/templates/module/` — template files (4 files)
