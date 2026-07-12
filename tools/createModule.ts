import path from 'node:path';
import { scaffoldModule, toPascalCase } from './utils/scaffold.js';
import { listDir, fileExists } from './utils/file-system.js';

function parseArgs(argv: string[]): { name?: string; pages: string[] } {
  let name: string | undefined;
  const pages: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--pages=')) {
      pages.push(...arg.replace('--pages=', '').split(',').map((s) => s.trim()).filter(Boolean));
    } else if (arg.startsWith('--pages')) {
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        pages.push(...next.split(',').map((s) => s.trim()).filter(Boolean));
        i++;
      }
    } else if (!name) {
      name = arg;
    }
  }
  return { name, pages };
}

const ROOT = path.join(process.cwd(), 'src', 'app', 'modules');

function main() {
  const { name, pages } = parseArgs(process.argv.slice(2));
  if (!name) {
    console.error('Usage: npm run module:create <name> [--pages=edit,settings]');
    process.exit(1);
  }

  const moduleDir = path.join(ROOT, name);
  if (fileExists(moduleDir)) {
    console.error(`Module "${name}" already exists at ${moduleDir}`);
    process.exit(1);
  }

  const created = scaffoldModule({
    kind: 'module',
    targetDir: moduleDir,
    name,
    route: name,
    pages,
  });

  console.log(`\n✓ Module "${name}" created`);
  created.forEach((c) => console.log(`  ${c}`));

  for (const page of pages) {
    const pageDir = path.join(moduleDir, 'pages', page);
    const childCreated = scaffoldModule({
      kind: 'page',
      targetDir: pageDir,
      name: page,
      route: page,
      pages: [],
    });
    console.log(`\n✓ Page "${name}/${page}" created`);
    childCreated.forEach((c) => console.log(`  ${c}`));
  }

  console.log(`\nMount in src/app/app.module.ts:`);
  console.log(`  import { ${toPascalCase(name)}Module } from '#modules/${name}/${name}.module.js';`);
  console.log(`  imports: [${toPascalCase(name)}Module]`);
}

main();
