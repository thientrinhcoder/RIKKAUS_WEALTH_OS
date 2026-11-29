#!/usr/bin/env node
/**
 * Proves the CloudFront router in infra/aws/web-router.js resolves every route in a web export.
 *
 *   npm run build:web && npm run web:routes:check
 *
 * The web preview is a private S3 bucket behind CloudFront, and S3 knows files, not routes. The
 * router function maps each clean URL to the HTML file `expo export` wrote for it. A new route with
 * a dynamic segment needs a line in that function, and forgetting it would only show up as a broken
 * deep link on the deployed preview, so this script loads the function as CloudFront would and
 * replays every exported route through it. It also checks that bundle and asset paths pass through
 * untouched. Exits 1 and lists every path that resolves wrongly.
 */
import { readFile, readdir } from 'node:fs/promises';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const exportDir = resolve(appRoot, process.argv[2] ?? 'dist');
const routerPath = resolve(appRoot, '../../infra/aws/web-router.js');

async function listHtml(dir) {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) =>
      relative(exportDir, resolve(entry.parentPath, entry.name)).split(sep).join('/'),
    );
}

/** The URL a visitor would type for an exported file, or null when no URL should reach it. */
function urlFor(file) {
  const segments = file.replace(/\.html$/, '').split('/');
  // Route groups such as `(app)` never appear in a URL; Expo writes the same page without them too.
  // `_sitemap` and `+not-found` are development and fallback pages, not routes.
  if (segments.some((s) => /^\(.*\)$/.test(s) || s.startsWith('_') || s.startsWith('+'))) {
    return null;
  }
  if (segments.at(-1) === 'index') segments.pop();
  const path = segments
    .map((s) => (/^\[\.\.\..+\]$/.test(s) ? 'a/b' : /^\[.+\]$/.test(s) ? 'a1b2c3' : s))
    .join('/');
  return `/${path}`;
}

function loadRouter(source) {
  // CloudFront Functions are a bare `function handler(event)`, not a module.
  return new Function(`${source}\nreturn handler;`)();
}

const handler = loadRouter(await readFile(routerPath, 'utf8'));
const route = (uri) => handler({ request: { uri } }).uri;
const encode = (file) => `/${file.replaceAll('[', '%5B').replaceAll(']', '%5D')}`;

const failures = [];
const files = await listHtml(exportDir);
if (files.length === 0) {
  console.error(`No HTML files in ${exportDir}. Run \`npm run build:web\` first.`);
  process.exit(1);
}

let checked = 0;
for (const file of files) {
  const url = urlFor(file);
  if (url === null) continue;
  const expected = encode(file);
  for (const candidate of url === '/' ? [url] : [url, `${url}/`]) {
    checked += 1;
    const actual = route(candidate);
    if (actual !== expected) failures.push(`${candidate} -> ${actual}, expected ${expected}`);
  }
}

for (const asset of ['/favicon.ico', '/_expo/static/js/web/entry-abc123.js', '/assets/font.ttf']) {
  checked += 1;
  const actual = route(asset);
  if (actual !== asset) failures.push(`${asset} -> ${actual}, expected it unchanged`);
}

if (failures.length > 0) {
  console.error('infra/aws/web-router.js does not resolve these exported routes:');
  for (const failure of failures) console.error(`  ${failure}`);
  console.error('Add the dynamic route to DYNAMIC_ROUTES in infra/aws/web-router.js.');
  process.exit(1);
}

console.log(
  `web-router.js resolves all ${checked} checked paths in ${relative(appRoot, exportDir)}.`,
);
