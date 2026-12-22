import {readFile, copyFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const target = 'ios/App/App';
const config = JSON.parse(await readFile(target + '/capacitor.config.json', 'utf8'));
assert.equal(config.appId, 'ca.hhfamily.test');
assert.equal(config.server, undefined);
assert.equal(await readFile(target + '/public/index.html','utf8'), await readFile('www/index.html','utf8'));
if (process.platform === 'darwin') {
  // Reuse the existing HH artwork at the resolution expected by the Xcode template.
  const icons = target + '/Assets.xcassets/AppIcon.appiconset';
  const {images} = JSON.parse(await readFile(icons + '/Contents.json','utf8'));
  const icon = images.find(i => i.size === '1024x1024');
  execFileSync('sips', ['-z','1024','1024','../../public/icons/hh-512.png','--out',icons + '/' + icon.filename]);
  for (const suffix of ['', '-1', '-2']) {
    await copyFile('../../public/icons/hh-512.png',target + '/Assets.xcassets/Splash.imageset/splash-2732x2732' + suffix + '.png');
  }
}
