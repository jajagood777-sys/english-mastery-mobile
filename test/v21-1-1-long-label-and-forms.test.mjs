import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('v22.48.0 smart long-label button anti-clip guard and luxury form controls', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(pkg.version, '22.48.0');
  assert.match(sw, /english-cultivation-static-v22\.48\.0/);
  assert.match(app, /is-long-label/);
  assert.match(css, /\.btn\.is-long-label/);
  assert.match(css, /Mobile Anti-Clip Long-Label Guard/);
  assert.match(css, /font-size: 16px;/);
});
