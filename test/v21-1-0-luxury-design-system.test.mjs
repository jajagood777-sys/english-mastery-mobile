import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('v21.1.2 Fortune-500 Luxury Design System: centered headings, single-line tactile buttons, and dual light/dark tokens', () => {
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(pkg.version, '21.1.2');
  assert.match(sw, /english-cultivation-static-v21\.1\.2/);
  assert.match(css, /v21\.1\.2 Flagship Fortune-500 Luxury Design System/);
  assert.match(css, /--lux-primary-bg:/);
  assert.match(css, /--lux-focus-ring:/);
  assert.match(css, /text-align: center;/);
  assert.match(css, /white-space: nowrap;/);
  assert.match(css, /justify-content: center;/);
  assert.match(css, /border-radius: 999px;/);
});
