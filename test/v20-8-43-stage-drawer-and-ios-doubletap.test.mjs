import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  createDoubleTapWordDetector,
  notifyReadingScrolled,
  resetDoubleTapGlobalState,
} from '../p1-reading-doubletap-mark.mjs';

test('v22.52.0 cross-render global dedupe blocks synthetic dblclick after touchend unmark + render()', () => {
  resetDoubleTapGlobalState();
  const d1 = createDoubleTapWordDetector();
  d1.onTouchStart(120, 240);
  assert.equal(d1.onTouchEnd(120, 240, 1000).isDoubleTap, false);
  d1.onTouchStart(122, 241);
  const second = d1.onTouchEnd(122, 241, 1180);
  assert.equal(second.isDoubleTap, true);

  // Simulate render() tearing down <article> and creating a brand-new detector instance
  const d2 = createDoubleTapWordDetector();
  const synth = d2.onDblClick(1210);
  assert.equal(synth.isDoubleTap, false);
  assert.equal(synth.reason, 'deduped');

  // After cooldown window (>650ms), desktop dblclick works again
  const later = d2.onDblClick(2000);
  assert.equal(later.isDoubleTap, true);
});

test('v22.52.0 touchmove excursion and recent scroll suppress accidental double-tap word marks', () => {
  resetDoubleTapGlobalState();
  const d = createDoubleTapWordDetector();

  // Mid-touch finger drag > 10px then back to start must be rejected
  d.onTouchStart(100, 100);
  d.onTouchMove(100, 125);
  const dragged = d.onTouchEnd(101, 101, 2000);
  assert.equal(dragged.isDoubleTap, false);
  assert.equal(dragged.reason, 'drag');

  // Recent scroll suppresses tap
  notifyReadingScrolled(3000);
  d.onTouchStart(100, 100);
  const afterScroll = d.onTouchEnd(100, 100, 3150);
  assert.equal(afterScroll.isDoubleTap, false);
  assert.equal(afterScroll.reason, 'scroll');
});

test('v22.52.0 app.js wires ribbon multi-stage report drawer, completed pill guard, and touchmove listener', () => {
  const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /stageReportDrawerOpen/);
  assert.match(src, /ribbon-stage-report-drawer/);
  assert.match(src, /Stage Reports/);
  assert.match(src, /notifyReadingScrolled/);
  assert.match(src, /dtDetector\.onTouchMove/);
});

test('v22.52.0 finished stages with skipped tasks (status=partial) display checkmark and open drawer', () => {
  const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(src, /c\.status === "completed" \|\| c\.status === "partial"/);
  const mod = fs.readFileSync(new URL('../p1-stage-checkpoint-report.mjs', import.meta.url), 'utf8');
  assert.match(mod, /st\.status === 'completed' \|\| st\.status === 'partial'/);
});
