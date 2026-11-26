import { mkdir, readdir, copyFile, cp } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'dist');
await mkdir(output, { recursive: true });
const pages = (await readdir(root)).filter(name => name.endsWith('.html') || name === '.nojekyll');
await Promise.all(pages.map(name => copyFile(path.join(root, name), path.join(output, name))));
for (const dir of ['css', 'js', 'assets']) {
  await cp(path.join(root, dir), path.join(output, dir), { recursive: true });
}
console.log(`Packaged ${pages.length} pages plus css/, js/ and assets/ in dist/`);
