import path from 'node:path';
import fs from 'node:fs';
import { scaffoldModule, toPascalCase } from './utils/scaffold.js';
import { render } from './utils/template.js';
import { listDir, fileExists } from './utils/file-system.js';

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
    console.error('Usage: npm run page:create <module> <page...>  (e.g. profile edit advanced)');
    process.exit(1);
  }

  const pageDir = resolvePageDir(segments);
  if (fileExists(pageDir)) {
    console.error(`Page "${segments.join('/')}" already exists at ${pageDir}`);
    process.exit(1);
  }

  // Create each level bottom-up, each knowing its immediate child.
  for (let depth = 1; depth < segments.length; depth++) {
    const prefix = segments.slice(0, depth + 1);
    const dir = resolvePageDir(prefix);
    const parentDir = resolvePageDir(prefix.slice(0, depth));
    if (!fileExists(parentDir)) {
      console.error(`Parent "${prefix.slice(0, -1).join('/')}" does not exist.`);
      process.exit(1);
    }
    if (fileExists(dir)) continue;

    const immediateChild = depth < segments.length - 1 ? segments[depth + 1] : null;
    scaffoldModule({
      kind: isTopLevelModule(dir) ? 'module' : 'page',
      targetDir: dir,
      name: prefix[prefix.length - 1],
      route: prefix[prefix.length - 1],
      pages: immediateChild ? [immediateChild] : [],
    });
    console.log(`✓ Created ${prefix.join('/')}`);
  }

  // The final (leaf) page already created; refresh the leaf itself and its parent.
  renderModule(pageDir, segments);
  renderModule(resolvePageDir(segments.slice(0, -1)), segments.slice(0, -1));

  console.log(`\nRoute mounted at: /${segments.join('/')}`);
}

main();