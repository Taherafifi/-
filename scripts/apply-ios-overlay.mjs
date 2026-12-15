// Copies the iOS overlay (the app icon set) into the project that `npx cap add ios`
// generated. The generated project starts from the Capacitor template, whose AppIcon is a
// blue placeholder, so every build has to be given the real icon here.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync, existsSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const overlay = join(root, 'mobile', 'ios-overlay', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
const dest = join(root, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');

if (!existsSync(join(root, 'ios', 'App', 'App'))) {
  console.error('ios/App/App does not exist: run `npx cap add ios` first');
  process.exit(1);
}
if (!existsSync(overlay)) {
  console.error(`icon overlay missing at ${overlay}`);
  process.exit(1);
}

mkdirSync(dest, { recursive: true });
// wipe the template's catalog so nothing of the placeholder survives
for (const name of readdirSync(dest)) rmSync(join(dest, name), { recursive: true, force: true });

const manifest = JSON.parse(readFileSync(join(overlay, 'Contents.json'), 'utf8'));
let copied = 0;
for (const name of readdirSync(overlay)) {
  const src = join(overlay, name);
  if (statSync(src).isDirectory()) continue;
  copyFileSync(src, join(dest, name));
  if (name.endsWith('.png')) copied++;
}

// every image the catalog declares must be present, and every png present must be declared
const declared = new Set(manifest.images.map((i) => i.filename));
const present = readdirSync(dest).filter((n) => n.endsWith('.png'));
const missing = [...declared].filter((n) => !existsSync(join(dest, n)));
const undeclared = present.filter((n) => !declared.has(n));
console.log(`app icon set: ${copied} png, ${manifest.images.length} entries`);
for (const n of present.sort()) console.log(`  ${n} ${statSync(join(dest, n)).size}B`);
if (missing.length) { console.error(`declared but missing: ${missing.join(', ')}`); process.exit(1); }
if (undeclared.length) { console.error(`present but not declared: ${undeclared.join(', ')}`); process.exit(1); }
if (manifest.images.length < 18) { console.error('icon set is smaller than the full set iOS asks for'); process.exit(1); }

// the Xcode target must point at this catalog
const pbx = readFileSync(join(root, 'ios', 'App', 'App.xcodeproj', 'project.pbxproj'), 'utf8');
if (!/ASSETCATALOG_COMPILER_APPICON_NAME = AppIcon;/.test(pbx)) {
  console.error('ASSETCATALOG_COMPILER_APPICON_NAME is not AppIcon in project.pbxproj');
  process.exit(1);
}
console.log('project.pbxproj points at AppIcon');
