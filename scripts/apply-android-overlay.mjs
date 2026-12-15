// Copies the Android overlay into the project that `npx cap add android` generated,
// and stamps the app version from package.json into both the Gradle build and the web bundle.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const bits = String(pkg.version).split('.');
const versionName = `${bits[0] || 1}.${bits[1] || 0}`;
const versionCode = Number(bits[0] || 1) * 100 + Number(bits[1] || 0);
console.log(`app version ${versionName} (code ${versionCode})`);

const overlay = join(root, 'mobile', 'android-overlay');
const androidMain = join(root, 'android', 'app', 'src', 'main');

function walk(from, to) {
  for (const name of readdirSync(from)) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) {
      mkdirSync(dst, { recursive: true });
      walk(src, dst);
    } else {
      mkdirSync(dirname(dst), { recursive: true });
      copyFileSync(src, dst);
      console.log(`  + ${dst.slice(root.length + 1)}`);
    }
  }
}
walk(join(overlay, 'java'), join(androidMain, 'java'));
walk(join(overlay, 'res'), join(androidMain, 'res'));

// Manifest: allow the app to hand an APK to the system installer, and give it its own FileProvider.
const manifestPath = join(androidMain, 'AndroidManifest.xml');
let manifest = readFileSync(manifestPath, 'utf8');
if (!manifest.includes('REQUEST_INSTALL_PACKAGES')) {
  manifest = manifest.replace(/<manifest([^>]*)>/, (m) => `${m}\n    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />`);
}
if (!manifest.includes('.apkprovider')) {
  const provider = `
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.apkprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/apk_paths" />
        </provider>
`;
  manifest = manifest.replace('</application>', `${provider}    </application>`);
}
writeFileSync(manifestPath, manifest);
console.log('  + AndroidManifest.xml patched');

// Gradle: versionName / versionCode come from package.json so the app knows what it is.
const gradlePath = join(root, 'android', 'app', 'build.gradle');
let gradle = readFileSync(gradlePath, 'utf8');
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`);
writeFileSync(gradlePath, gradle);
console.log(`  + build.gradle -> ${versionName} / ${versionCode}`);
