// Copies the static Sufra site into www/ for Capacitor.
// The web app has no bundler: the files in the repo root ARE the build.
import { readdirSync, mkdirSync, copyFileSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'www');

const SKIP = new Set(['node_modules', 'www', 'ios', 'android', 'scripts', '.github', '.git', 'Payload']);
const KEEP = /\.(html|js|webmanifest|png|jpg|jpeg|svg|ico|json|css|txt)$/i;
const SKIP_FILES = new Set(['package.json', 'package-lock.json', 'capacitor.config.json']);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

let n = 0;
for (const name of readdirSync(root)) {
  if (SKIP.has(name) || SKIP_FILES.has(name)) continue;
  const p = join(root, name);
  if (!statSync(p).isFile() || !KEEP.test(name)) continue;
  copyFileSync(p, join(out, name));
  n++;
}
console.log(`www/ ready with ${n} files`);
