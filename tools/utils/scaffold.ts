import fs from 'node:fs';
import path from 'node:path';
import { render } from './template.js';
import { ensureDir, writeFileSafe } from './file-system.js';

export function toPascalCase(input: string): string {
  return input
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

export function toCamelCase(input: string): string {
  const pascal = toPascalCase(input);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function readTemplate(kind: 'module' | 'page', file: string): string {
  return fs.readFileSync(
    path.join(process.cwd(), 'tools', 'templates', kind, file),
    'utf-8',
  );
}

/**
 * Generate a module/page (they share structure) into `targetDir`.
 * `pages` is the list of immediate child page names (already present or to be created).
 */
export function scaffoldModule(opts: {
  kind: 'module' | 'page';
  targetDir: string;
  name: string;
  route: string;
  pages: string[];
}): string[] {
  const { kind, targetDir, name, route, pages } = opts;
  ensureDir(targetDir);
  ensureDir(path.join(targetDir, 'pages'));

  const Name = toPascalCase(name);
  const vars = {
    name,
    route,
    Name,
    ModuleName: `${Name}Module`,
    ControllerName: `${Name}Controller`,
    ServiceName: `${Name}Service`,
    serviceVar: toCamelCase(name),
    PageModuleName: '',
    pages: pages.join(','),
  };

  const files: Array<[string, string]> = [
    [`${name}.module.ts`, readTemplate(kind, 'module.ts.template')],
    [`${name}.controller.ts`, readTemplate(kind, 'controller.ts.template')],
    [`${name}.service.ts`, readTemplate(kind, 'service.ts.template')],
    [`${name}.interface.ts`, readTemplate(kind, 'interface.ts.template')],
  ];

  const created: string[] = [];
  for (const [fileName, template] of files) {
    const content = render(template, vars);
    const result = writeFileSafe(path.join(targetDir, fileName), content);
    created.push(`${result}: ${path.join(targetDir, fileName)}`);
  }

  return created;
}
