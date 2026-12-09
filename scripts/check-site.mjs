import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'cheerio';

const root = 'dist';
import config from '../astro.config.mjs';
const base = config.base.replace(/\/$/, '') + '/';
const origin = new URL(config.site).origin;
const catalog = JSON.parse(readFileSync('src/generated/catalog.json', 'utf8'));
const routes = ['', ...catalog.docs.map(doc => doc.route + '/')];
const pages = new Map(routes.map(route => [
  base + route,
  load(readFileSync(join(root, route, 'index.html'), 'utf8'))
]));
const errors = [];
let links = 0;
for (const [route, $] of pages) {
  if (!$('main h1').length) errors.push(route + ': missing heading');
  if ($('.brand strong').text().trim() !== 'Portal de Estudos') errors.push(route + ': incorrect portal branding');
  if (!$('title').text().includes('Portal de Estudos')) errors.push(route + ': incorrect page title');
  if ($('.katex-error').length) errors.push(route + ': invalid formula');
  $('a[href],img[src],script[src],link[href]').each((_, el) => {
    const raw = $(el).attr('href') || $(el).attr('src');
    if (!raw) return;
    const url = new URL(raw, origin + route);
    if (url.origin === origin && /^\/study-portal(?:\/|$)/.test(url.pathname)) {
      errors.push(route + ': outdated portal URL ' + raw);
      return;
    }
    if (url.origin !== origin || !url.pathname.startsWith(base)) return;
    links++;
    const relative = decodeURIComponent(url.pathname.slice(base.length));
    let path = join(root, relative);
    if (existsSync(path) && statSync(path).isDirectory()) path = join(path, 'index.html');
    if (!existsSync(path)) {
      errors.push(route + ': missing ' + raw);
      return;
    }
    if (el.name !== 'a' || !url.hash || !path.endsWith('.html')) return;
    const canonical = url.pathname.replace(/index\.html$/, '').replace(/\/?$/, '/');
    const target = pages.get(canonical) || load(readFileSync(path, 'utf8'));
    const id = decodeURIComponent(url.hash.slice(1));
    if (id && !target('[id]').toArray().some(node => node.attribs.id === id)) {
      errors.push(route + ': missing anchor ' + raw);
    }
  });
}
if (!existsSync(join(root, 'pagefind', 'pagefind.js'))) errors.push('Missing Pagefind index');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log('Validated ' + pages.size + ' pages and ' + links + ' internal links/assets.');
}
