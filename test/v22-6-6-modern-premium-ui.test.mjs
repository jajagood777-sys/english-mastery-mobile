import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { APP_VERSION } from '../core.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

test('v22.10.1 Aurora Obsidian & Porcelain Modern Premium UI tokens, floating dock & zero night-selector leaks', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

  assert.equal(APP_VERSION, '22.10.1');
  assert.equal(pkg.version, '22.10.1');
  assert.ok(sw.includes('english-cultivation-static-v22.10.1'));

  // Design system tokens & modern visual hooks
  assert.match(css, /v22\.6\.6 Aurora Obsidian & Porcelain/);
  assert.match(css, /--v2266-btn-primary-bg:/);
  assert.match(css, /--v2266-card-shadow:/);
  assert.match(css, /@keyframes ydSurfaceEnter/);

  // Hard regression guards
  assert.equal((css.match(/body\[data-theme="night"\]/g) || []).length, 0, 'must have zero body[data-theme="night"] leaks');
  assert.doesNotMatch(html, /[\u4e00-\u9fff]/, 'index.html must remain 100% pure English');
});
