#!/usr/bin/env node
/**
 * Proves the Development Caddyfile serves every route in a web export as its own page.
 *
 *   npm run build:web && npm run web:routes:check
 *
 * Development serves the export from Caddy (infra/lightsail/Caddyfile), and Caddy knows files, not
 * routes. `expo export` writes one HTML file per route, and a dynamic segment keeps its bracketed
 * name, so `/holdings/<id>` only works because the Caddyfile has a rewrite for it. Forgetting that
 * rewrite for a new dynamic route would show up only as a broken deep link on the deployed
 * environment, so this script starts the real Caddy image with the real Caddyfile in front of the
 * export and requests every route, its trailing-slash form, a bundle, an unknown URL and an API
 * path. Exits 1 and lists every request that was answered wrongly. Needs Docker.
 */
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const appRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const exportDir = resolve(appRoot, process.argv[2] ?? 'dist');
const lightsailDir = resolve(appRoot, '../../infra/lightsail');
const caddyfile = resolve(lightsailDir, 'Caddyfile');
const port = 18090;
const base = `http://127.0.0.1:${port}`;

// The image is read from compose.yaml so the check always runs the Caddy version that is deployed.
const compose = await readFile(resolve(lightsailDir, 'compose.yaml'), 'utf8');
const caddyImage = compose.match(/^\s*image:\s*(caddy:\S+)\s*$/m)?.[1];
if (!caddyImage) throw new Error('No caddy image in infra/lightsail/compose.yaml');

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

const files = await listHtml(exportDir);
if (files.length === 0) {
  console.error(`No HTML files in ${exportDir}. Run \`npm run build:web\` first.`);
  process.exit(1);
}

const container = execFileSync(
  'docker',
  [
    'run',
    '--detach',
    '--rm',
    '--publish',
    `127.0.0.1:${port}:8080`,
    '--env',
    'SITE_HOST=:8080',
    '--volume',
    `${caddyfile}:/etc/caddy/Caddyfile:ro`,
    '--volume',
    `${exportDir}:/srv/web/current:ro`,
    caddyImage,
  ],
  { encoding: 'utf8' },
).trim();

const failures = [];
let checked = 0;

try {
  for (let attempt = 0; ; attempt += 1) {
    try {
      await fetch(`${base}/`);
      break;
    } catch (error) {
      if (attempt === 50) throw error;
      await new Promise((done) => setTimeout(done, 200));
    }
  }

  const expect = async (path, check) => {
    checked += 1;
    const response = await fetch(`${base}${path}`, { redirect: 'manual' });
    const problem = await check(response);
    if (problem) failures.push(`${path} -> ${problem}`);
  };
  const servesFile = (file) => async (response) => {
    const body = await response.text();
    if (response.status !== 200) return `${response.status}, expected 200 with ${file}`;
    if (body !== (await readFile(resolve(exportDir, file), 'utf8'))) return `not ${file}`;
    return null;
  };

  for (const file of files) {
    const url = urlFor(file);
    if (url === null) continue;
    await expect(url, servesFile(file));
    if (url !== '/') await expect(`${url}/`, servesFile(file));
  }

  // A real bundle from this export, served as it is and cached as immutable.
  const bundle = (await readFile(resolve(exportDir, 'index.html'), 'utf8')).match(
    /\/_expo\/static\/js\/web\/[^"]+\.js/,
  )?.[0];
  if (!bundle) {
    failures.push('index.html names no bundle under /_expo/static/js/web/');
  } else {
    await expect(bundle, async (response) => {
      await response.arrayBuffer();
      if (response.status !== 200) return `${response.status}, expected 200`;
      if (!/immutable/.test(response.headers.get('cache-control') ?? '')) {
        return 'not cached as immutable';
      }
      return null;
    });
  }

  // An unknown URL answers 404 with the app's own not-found page when the export has one.
  const notFound = existsSync(resolve(exportDir, '+not-found.html')) ? '+not-found.html' : null;
  await expect('/no-such-page-anywhere', async (response) => {
    const body = await response.text();
    if (response.status !== 404) return `${response.status}, expected 404`;
    if (notFound && body !== (await readFile(resolve(exportDir, notFound), 'utf8'))) {
      return `404 without ${notFound}`;
    }
    return null;
  });

  // API paths must reach the reverse proxy, never the file server. Nothing listens behind it here,
  // so the proxy's 502 is the proof.
  for (const path of ['/api/v1/meta', '/actuator/health']) {
    await expect(path, async (response) => {
      await response.arrayBuffer();
      return response.status === 502 ? null : `${response.status}, expected the proxy's 502`;
    });
  }
} finally {
  execFileSync('docker', ['stop', container], { stdio: 'ignore' });
}

if (failures.length > 0) {
  console.error('infra/lightsail/Caddyfile does not serve these paths correctly:');
  for (const failure of failures) console.error(`  ${failure}`);
  console.error('A new dynamic route needs a rewrite in infra/lightsail/Caddyfile.');
  process.exit(1);
}

console.log(
  `infra/lightsail/Caddyfile serves all ${checked} checked paths in ${relative(appRoot, exportDir)}.`,
);
