// Writes a real HTML file for every route, so pages load with their content,
// return 200 on GitHub Pages, and carry their own title and preview text.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SITE_URL, metaFor, render, routes } from '../dist-ssr/entry-server.js';

const template = readFileSync('dist/index.html', 'utf8');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function page(url, indexable = true) {
  const { title, description } = metaFor(url);
  return template
    .replaceAll('__TITLE__', esc(title))
    .replaceAll('__DESCRIPTION__', esc(description))
    .replaceAll('__URL__', SITE_URL + url)
    .replace('<!--robots-->', indexable ? '' : '<meta name="robots" content="noindex" />')
    .replace('<div id="root"></div>', () => `<div id="root">${render(url)}</div>`);
}

for (const url of routes) {
  const file = join('dist', url, 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(url));
}
// Projects that had their own page on the previous site now live in the list on the home page.
for (const old of ['smog-sentry', 'marketwiz', 'textnet', 'assistnet', 'twitter-pipeline', 'invest-edge']) {
  mkdirSync(join('dist/projects', old), { recursive: true });
  writeFileSync(
    join('dist/projects', old, 'index.html'),
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/#more"><link rel="canonical" href="${SITE_URL}/"><a href="/#more">This project moved to the home page</a></html>`
  );
}
writeFileSync('dist/404.html', page('/404', false));
writeFileSync(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${SITE_URL}${r}</loc></url>`)
    .join('\n')}\n</urlset>\n`
);
console.log(`Prerendered ${routes.length} pages and 404.html`);
