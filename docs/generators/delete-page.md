# deletePage

Removes a nested page and refreshes its parent module.

## Usage

```bash
npm run page:delete -- <module> <page...>
```

## Examples

```bash
# Delete a single page
npm run page:delete -- profile settings

# Delete a deeply nested page
npm run page:delete -- profile edit advanced sections
```

## What Gets Deleted

The page directory and all its children are removed:

```bash
npm run page:delete -- profile edit advanced
```

Deletes:
```
modules/profile/pages/edit/pages/advanced/   # Deleted (and everything inside)
```

## Parent Refresh

After deletion, the parent module is re-rendered from its template:

```
edit.module.ts → re-rendered without AdvancedModule import
```

This ensures the parent's `imports` and `pages` map stay consistent.

## Safety

- Fails with an error if the page doesn't exist
- Fails if the path has fewer than 2 segments (must specify module + page)
- Parent refresh only runs if the parent directory exists

## Source

- `tools/deletePage.ts` — main script
- `tools/utils/file-system.ts` — `removeDir()`, `listDir()` functions
- `tools/utils/scaffold.ts` — `toPascalCase()` helper
