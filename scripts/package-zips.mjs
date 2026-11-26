// Splits build/ into the Curious Reader ZIPs (third-party spec §5, Layout A; DEVSPEC §8.2):
//   release/pick1ofx-core.zip            engine tier: index.html at the root, no lang/
//   release/pick1ofx-lang-english.zip    language tier: lang/english/** only
// Run `npm run package` (builds first). Fails if the build breaks an offline rule.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { zipSync } from 'fflate';

const ENGINE_SLUG = 'pick1ofx'; // to be confirmed with the container team (DEVSPEC §1)
const BUILD = 'build';
const OUT = 'release';

const fail = (message) => {
  console.error(`package: ${message}`);
  process.exit(1);
};

if (!existsSync(join(BUILD, 'index.html'))) fail('build/index.html not found. Run `npm run build` first.');

const files = readdirSync(BUILD, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => {
    const abs = join(entry.parentPath, entry.name);
    return { abs, rel: relative(BUILD, abs).split(sep).join('/') };
  });

// Offline compliance audit (spec §2.1, §7a; TESTSPEC TC-53..55).
const errors = [];
for (const { abs, rel } of files) {
  if (rel.endsWith('.map')) errors.push(`${rel}: source maps must not ship`);
  if (!/\.(html|css|js)$/.test(rel)) continue;
  const text = readFileSync(abs, 'utf8');
  if (/(?:src|href)=["']\/(?!\/)/.test(text)) errors.push(`${rel}: absolute src/href`);
  if (/url\(\s*["']?\/(?!\/)/.test(text)) errors.push(`${rel}: absolute CSS url(/...)`);
  if (/Statsig|Sentry|Workbox|googletagmanager|navigator\.serviceWorker\.register/i.test(text)) {
    errors.push(`${rel}: forbidden SDK or service worker registration`);
  }
  if (rel === 'index.html') {
    if (/type=["']module["']/.test(text)) errors.push('index.html: module scripts are blocked on file://');
    if (/<script[^>]+src=["']https?:/.test(text)) errors.push('index.html: external <script src>');
  }
}

// The language file must match the source of truth (DEVSPEC §3.1).
const shipped = join(BUILD, 'lang', 'english', 'set5.json');
if (!existsSync(shipped)) {
  errors.push('lang/english/set5.json is missing');
} else if (readFileSync(shipped, 'utf8') !== readFileSync('pick_one_set5.json', 'utf8')) {
  errors.push('lang/english/set5.json differs from pick_one_set5.json');
}
if (errors.length > 0) fail(`offline audit failed:\n  ${errors.join('\n  ')}`);

// Store-only (level 0) extracts fastest on low-end devices.
const zip = (entries) =>
  zipSync(Object.fromEntries(entries.map((f) => [f.rel, readFileSync(f.abs)])), { level: 0 });

const engine = files.filter((f) => !f.rel.startsWith('lang/'));
const language = files.filter((f) => f.rel.startsWith('lang/english/'));
const stray = files.filter((f) => f.rel.startsWith('lang/') && !f.rel.startsWith('lang/english/'));
if (stray.length > 0) fail(`unexpected language folders: ${stray.map((f) => f.rel).join(', ')}`);

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const jobs = [
  [`${ENGINE_SLUG}-core.zip`, engine],
  [`${ENGINE_SLUG}-lang-english.zip`, language],
];
for (const [name, entries] of jobs) {
  writeFileSync(join(OUT, name), zip(entries));
  console.log(`package: ${OUT}/${name} (${entries.length} files)`);
}
