import {build} from 'vite';
import react from '@vitejs/plugin-react';
import {copyFile, mkdir, readFile} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const outDir = resolve(here, 'www');
const config = JSON.parse(await readFile(resolve(here, 'capacitor.config.json'), 'utf8'));
assert.equal(config.appId, 'ca.hhfamily.test');
assert.equal(config.webDir, 'www');
assert.equal(config.server, undefined, 'Only bundled web assets are permitted.');
assert.equal(process.env.VITE_APP_ENV ?? 'test', 'test', 'This target only supports HH TEST.');
assert(!process.env.VITE_SUPABASE_URL && !process.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  'Remove backend overrides. Use the public HH TEST defaults in src/config.ts.');

// Independent of the Pages build. No environment files, admin entry, PWA worker or marketing bundle.
await build({
  root, base: './', configFile: false, publicDir: false, envFile: false, envPrefix: [],
  define: {'import.meta.env.VITE_APP_ENV': JSON.stringify('test'), __HH_BUNDLED_IOS__: 'true'},
  plugins: [react(), {
    name: 'hh-ios-test-entry',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        assert(html.includes('src="/src/main.tsx"'));
        return html.replace('src="/src/main.tsx"', 'src="/mobile/ios-test/main.ts"')
          .replace('<title>HH</title>', '<title>HH Test</title>')
          .replace(/<link rel="manifest"[^>]+>/, '');
      }
    }
  }],
  build: {outDir, emptyOutDir: true, sourcemap: false}
});
for (const file of ['favicon.svg','icon.svg','icons/hh-180.png','icons/hh-apple-touch-v2.png','homepage/screens/home.webp']) {
  const dest = resolve(outDir, file);
  await mkdir(dirname(dest), {recursive:true});
  await copyFile(resolve(root,'public',file), dest);
}
