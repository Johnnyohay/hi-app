// Moves every asset of the exported demo into one folder and updates the
// references, so docs/demo/ works on GitHub Pages without folders that start
// with "_" or are called "node_modules". Run by `npm run build:demo`.
import { existsSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative } from 'node:path';

const root = 'docs/demo';
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

rmSync(join(root, '(tabs)'), { recursive: true, force: true });
rmSync(join(root, '(tabs).html'), { force: true });
rmSync(join(root, '_sitemap.html'), { force: true });
rmSync(join(root, 'metadata.json'), { force: true });
rmSync(join(root, '+not-found.html'), { force: true });

const moves = walk(root).map((path) => relative(root, path)).filter((path) => path.startsWith('_expo/') || path.startsWith('assets/'));
const text = walk(root).filter((path) => /\.(html|js|css)$/.test(path));
const contents = new Map(text.map((path) => [path, readFileSync(path, 'utf8')]));
const joined = [...contents.values()].join('\n');

for (const from of moves) {
  const to = basename(from);
  const used = joined.includes(from) || joined.includes(encodeURI(from));
  // The font packages list every weight; only the ones _layout.tsx loads are ever requested.
  const unusedFont = to.endsWith('.ttf') && !/^IBMPlex(Sans_(400Regular|500Medium|600SemiBold|700Bold)|Mono_(400Regular|500Medium))\./.test(to);
  if (unusedFont || (!used && !/\.(js|css)$/.test(from))) {
    rmSync(join(root, from));
    continue;
  }
  if (existsSync(join(root, to))) throw new Error(`Two demo files are called ${to}`);
  for (const [path, body] of contents) {
    contents.set(path, body.replaceAll(encodeURI(from), to).replaceAll(from, to));
  }
}
for (const [path, body] of contents) writeFileSync(path, body);
for (const from of moves) if (existsSync(join(root, from))) renameSync(join(root, from), join(root, basename(from)));
for (const dir of ['_expo', 'assets', 'thread']) rmSync(join(root, dir), { recursive: true, force: true });
