import path from 'node:path';
import fs from 'node:fs';
import { removeDir } from './utils/file-system.js';

const ROOT = path.join(process.cwd(), 'src', 'app', 'modules');

function main() {
  const name = process.argv[2];
  if (!name) {
    console.error('Usage: npm run module:delete <name>');
    process.exit(1);
  }

  const moduleDir = path.join(ROOT, name);
  if (!fs.existsSync(moduleDir)) {
    console.error(`Module "${name}" not found at ${moduleDir}`);
    process.exit(1);
  }

  removeDir(moduleDir);
  console.log(`✓ Deleted module "${name}" (and all nested pages)`);
}

main();
