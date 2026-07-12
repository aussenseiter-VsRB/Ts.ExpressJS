import path from 'node:path';
import fs from 'node:fs';
import { removeDir, listDir, fileExists } from './utils/file-system.js';
import { render } from './utils/template.js';
import { toPascalCase } from './utils/scaffold.js';

const ROOT = path.join(process.cwd(), 'src', 'app', 'modules');

function resolvePageDir(segments: string[]): string {
  let dir = ROOT;
  for (let i = 0; i < segments.length; i++) {
    dir = i === segments.length - 1 ? path.join(dir, segments[i]) : path.join(dir, segments[i], 'pages');
  }
  return dir;
}

function isTopLevelModule(dir: string): boolean {
  return path.dirname(dir) === ROOT;
}

function renderModule(dir: string, segments: string[]) {
  const name = segments[segments.length - 1];
  const pages = listDir(path.join(dir, 'pages'));
  const topLevel = isTopLevelModule(dir);
  const Name = toPascalCase(name);
  const templateDir = path.join(process.cwd(), 'tools', 'templates', topLevel ? 'module' : 'page');
  const template = fs.readFileSync(path.join(templateDir, 'module.ts.template'), 'utf-8');
  const content = render(template, {
    name,
    route: topLevel ? name : name,
    Name,
    ModuleName: `${Name}Module`,
    ControllerName: `${Name}Controller`,
    ServiceName: `${Name}Service`,
    serviceVar: name.charAt(0).toLowerCase() + name.slice(1),
    PageModuleName: '',
    pages: pages.join(','),
  });
  fs.writeFileSync(path.join(dir, `${name}.module.ts`), content);
}

function main() {
  const segments = process.argv.slice(2).filter(Boolean);
  if (segments.length < 2) {
    console.error('Usage: npm run page:delete <module> <page...>  (e.g. profile edit advanced)');
    process.exit(1);
  }

  const pageDir = resolvePageDir(segments);
  if (!fileExists(pageDir)) {
    console.error(`Page "${segments.join('/')}" not found at ${pageDir}`);
    process.exit(1);
  }

  removeDir(pageDir);
  console.log(`✓ Deleted page "${segments.join('/')}" (and all nested children)`);

  const parentSegments = segments.slice(0, -1);
  const parentDir = resolvePageDir(parentSegments);
  if (fileExists(parentDir)) {
    renderModule(parentDir, parentSegments);
    console.log(`✓ Refreshed parent "${parentSegments.join('/')}"`);
  }
}

main();