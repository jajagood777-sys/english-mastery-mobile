import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

test('v22.40.0 night-mode selectors use html[data-theme="night"] with zero body[data-theme="night"] leaks', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.equal(
    (css.match(/body\[data-theme="night"\]/g) || []).length,
    0,
    'styles.css must have zero body[data-theme="night"] selectors'
  );
  assert.match(css, /html\[data-theme="night"\]\s+\.mobile-nav/, 'night mode mobile-nav rule must target html[data-theme="night"]');
});

test('v22.40.0 leech 3px amber border and 40/60 thumb blind-tap bar CSS are defined', () => {
  const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
  assert.match(css, /\.vocab-prompt-card\.is-leech-amber[\s\S]*border-left:\s*3px solid #f59e0b/);
  assert.match(css, /\.vocab-blind-tap-bar[\s\S]*grid-template-columns:\s*2fr 3fr/);
  assert.match(css, /\.vocab-blind-tap-btn\.is-again/);
  assert.match(css, /\.vocab-blind-tap-btn\.is-good/);
});

test('v22.40.0 app.js implements pure-English leech amber indicator and 12ms haptic blind-tap bar', () => {
  const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.match(appJs, /_isLeechAmber/);
  assert.match(appJs, /is-leech-amber/);
  assert.match(appJs, /vocab-blind-tap-bar/);
  assert.match(appJs, /navigator\.vibrate\(12\)/);
  assert.match(appJs, /data-blind-tap','again'/);
  assert.match(appJs, /data-blind-tap','good'/);
});

test('v22.40.0 version strings are aligned across sw.js, package.json, and core.mjs', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const core = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
  assert.match(sw, /v22\.40\.0/);
  assert.equal(pkg.version, '22.40.0');
  assert.match(core, /22\.40\.0/);
});
