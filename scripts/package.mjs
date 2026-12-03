// Packs dist into dist.zip with index.html at the root of the archive.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { zipSync } from 'fflate';

const files = {};
for (const entry of await readdir('dist', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  files[relative('dist', path).replaceAll(sep, '/')] = await readFile(path);
}
await writeFile('dist.zip', zipSync(files));
console.log(`dist.zip: ${Object.keys(files).length} files`);
