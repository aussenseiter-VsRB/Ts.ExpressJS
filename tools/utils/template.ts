export type TemplateVars = Record<string, string>;

function toPascalCase(input: string): string {
  return input
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

/**
 * Minimal template engine supporting:
 *   {{ var }}            -> single-line value
 *   {{{ var }}}          -> raw value
 *   {{#each items}}...{{/each}}  -> repeat block; exposes {{ this }} and {{ this | pascal }}
 *   {{ this | pascal }}  -> PascalCase of the current each item
 */
export function render(template: string, vars: TemplateVars): string {
  let out = template;

  // {{{ raw }}}
  out = out.replace(/\{\{\{\s*(\w+)\s*\}\}\}/g, (_m, key) => vars[key] ?? '');

  // {{#each key}}...{{/each}}
  out = out.replace(
    /\{\{#each\s+(\w+)\s*\}\}([\s\S]*?)\{\{\/each\}\}/g,
    (_m, key: string, block: string) => {
      const raw = (vars[key] ?? '').trim();
      if (!raw) return '';
      const items = raw.split(',').map((s) => s.trim()).filter(Boolean);
      return items
        .map((item) =>
          block
            .replace(/\{\{\s*this\s*\|\s*pascal\s*\}\}/g, toPascalCase(item))
            .replace(/\{\{\s*this\s*\}\}/g, item),
        )
        .join('\n');
    },
  );

  // remaining {{ var }}
  out = out.replace(/\{\{\s*(\w+)\s*\}\}/g, (_m, key) => vars[key] ?? '');

  return out.trimEnd() + '\n';
}
