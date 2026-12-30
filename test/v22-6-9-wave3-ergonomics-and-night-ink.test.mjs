import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION } from '../core.mjs';
import { createThreeSecondUndoController, UNDO_PILL_DURATION_MS } from '../p1-mobile-ergonomics.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('v22.31.0 Wave 3 Track 5: 3-second undo controller fires once on undo and expires cleanly when untouched', () => {
  assert.equal(UNDO_PILL_DURATION_MS, 3000);
  let undoneCount = 0;
  let expiredCount = 0;
  let scheduledFn = null;
  let cleared = false;

  const ctrl = createThreeSecondUndoController({
    onUndo: () => { undoneCount += 1; },
    onExpire: () => { expiredCount += 1; },
    schedule: (fn) => { scheduledFn = fn; return 42; },
    cancel: () => { cleared = true; },
  });

  assert.equal(ctrl.state, 'active');
  assert.equal(ctrl.undo(), true);
  assert.equal(ctrl.undo(), false, 'second undo must be a no-op');
  assert.equal(undoneCount, 1);
  assert.equal(cleared, true);
  if (scheduledFn) scheduledFn();
  assert.equal(expiredCount, 0, 'expired callback must not fire after undo');

  let expired2 = 0;
  let fn2 = null;
  const ctrl2 = createThreeSecondUndoController({
    onExpire: () => { expired2 += 1; },
    schedule: (fn) => { fn2 = fn; return 99; },
    cancel: () => {},
  });
  fn2();
  assert.equal(ctrl2.state, 'expired');
  assert.equal(expired2, 1);
  assert.equal(ctrl2.undo(), false);
});

test('v22.31.0 Wave 3 Track 5 & Track 7: warm night-ink APCA tokens, 44ch/36ch measure, 44px tap floor, 28px edge guard & kb inset', () => {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

  assert.equal(APP_VERSION, '22.31.0');
  assert.equal(pkg.version, '22.31.0');
  assert.ok(sw.includes('english-cultivation-static-v22.31.0'));
  assert.ok(app.includes('--yd-kb-inset'));
  assert.match(css, /--v2269-night-ink-bg:\s*#131210;/);
  assert.match(css, /--yd-measure-en:\s*44ch;/);
  assert.match(css, /--yd-measure-cjk:\s*36ch;/);
  assert.match(css, /--yd-thumb-min-tap:\s*44px;/);
  assert.match(css, /--yd-edge-guard:\s*28px;/);
  assert.match(css, /--yd-tactile-ms:\s*95ms;/);
  assert.match(css, /\.yd-layer-prompt\b/);
  assert.match(css, /\.yd-layer-cue\b/);
  assert.match(css, /\.yd-layer-hint\b/);
  assert.equal((css.match(/body\[data-theme="night"\]/g) || []).length, 0);
});
