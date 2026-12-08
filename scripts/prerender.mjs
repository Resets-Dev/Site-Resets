import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { paths, render } from '../.ssr/prerender.js';

const output = new URL('../dist/', import.meta.url);
const template = (await readFile(new URL('index.html', output), 'utf8'))
  .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
  .replace(/\s*<meta\s+name="description"[^>]*>/i, '');

for (const path of paths) {
  const rendered = render(path);
  const head = rendered.slice(0, rendered.indexOf('<div'));
  const body = rendered.slice(head.length);
  const html = template
    .replace('</head>', () => head + '\n</head>')
    .replace(
      '<div id="root"></div>',
      () =>
        '<div id="root" data-prerender-path="' + path + '">' + body + '</div>',
    );
  const destination = join('dist', path.slice(1));
  await mkdir(dirname(destination), { recursive: true });
  await writeFile(destination, html);
}
