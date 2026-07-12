# deleteModule

Removes a module and all its nested pages.

## Usage

```bash
npm run module:delete -- <name>
```

## Examples

```bash
npm run module:delete -- profile
```

## What Gets Deleted

The entire directory tree under `src/app/modules/<name>/` is removed recursively:

```
modules/profile/              # Deleted
├── profile.module.ts
├── profile.controller.ts
├── profile.service.ts
├── profile.interface.ts
└── pages/                    # All nested pages deleted too
    ├── edit/
    └── settings/
```

## After Deletion

1. Remove the module import from `src/app/app.module.ts`:

```typescript
// Remove this line:
import { ProfileModule } from '#modules/profile/profile.module.js';

// And from the imports array:
imports: [
  // ProfileModule,  ← remove this
]
```

2. Remove any references to deleted services/controllers from other modules.

## Safety

- Fails with an error if the module doesn't exist
- Uses `fs.rmSync()` with `recursive: true, force: true`

## Source

- `tools/deleteModule.ts` — main script
- `tools/utils/file-system.ts` — `removeDir()` function
