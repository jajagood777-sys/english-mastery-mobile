import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION, buildBattleReport } from '../core.mjs';
import { computeFlexibleStreakState } from '../motivation.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const coreJs = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
const motivationJs = fs.readFileSync(path.join(root, 'motivation.mjs'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.40.0 version lock across runtime and core', () => {
  assert.equal(APP_VERSION, '22.40.0');
  assert.match(appJs, /APP_VERSION/);
});

test('v22.40.0 BJT alignment in core sanitizeFsrsStateForReport and motivation streak', () => {
  assert.match(coreJs, /const todayKey = dateKeyInTimeZone\(now instanceof Date \? now : new Date\(now\)\);/);
  assert.match(motivationJs, /Date\.now\(\) \+ 8 \* 3600 \* 1000/);

  // 2026-12-29T18:30:00Z is 2026-12-30 02:30 BJT -> lapsedTodayCount must match BJT 2026-12-30
  const bjtEarlyMorning = new Date('2026-12-29T18:30:00Z');
  const report = buildBattleReport({
    session: {
      id: 'sess-bjt-test',
      startedAt: bjtEarlyMorning.toISOString(),
      endedAt: bjtEarlyMorning.toISOString(),
      activeMs: 60000
    },
    now: bjtEarlyMorning,
    items: [],
    attempts: [],
    fsrsState: {
      resilience: {
        d: 5.5,
        s: 2.0,
        r: 0.7,
        reps: 2,
        lapses: 1,
        consecutiveMisses: 1,
        reviewLog: [{ date: '2026-12-30', rating: 1 }]
      }
    }
  });
  assert.equal(report.fsrs_state_summary.lapsedTodayCount, 1);

  // Explicit todayStr still remains deterministic
  const streak = computeFlexibleStreakState(['2026-12-30', '2026-12-29'], { todayStr: '2026-12-30' });
  assert.equal(streak.activeDays30, 2);
  assert.equal(streak.repairEligible, false);
});

test('v22.40.0 Pocket Radio Escape-to-close, dialog ARIA, and search enterKeyHint', () => {
  assert.match(appJs, /panel\.setAttribute\("role", "dialog"\)/);
  assert.match(appJs, /panel\.setAttribute\("aria-modal", "true"\)/);
  assert.match(appJs, /searchInp\.enterKeyHint = "search"/);
  assert.match(appJs, /qSearchInp\.enterKeyHint = "search"/);
  assert.match(appJs, /document\.addEventListener\("keydown", e => \{ if \(e\.isComposing \|\| e\.keyCode === 229\) return; if \(e\.key === "Escape" && radioOpen\)/);
});

test('v22.40.0 Saved Reading Words search enterKeyHint, 1-tap Clear Filters, and export toast', () => {
  assert.match(appJs, /query\.enterKeyHint='search'/);
  assert.match(appJs, /const clearFilters=btn\("Clear Filters"/);
  assert.match(appJs, /clearFilters\.disabled=!hasFilter;clearFilters\.hidden=!hasFilter;/);
  assert.match(appJs, /notify\("Downloaded "\+rows\.length\+" saved reading word\(s\) \(\.txt\)\."\)/);
});

test('v22.40.0 Night-mode high-contrast parity for Pocket Radio banners and Settings entry notice', () => {
  assert.match(stylesCss, /html\[data-theme="night"\] \.radio-unclear-banner/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.radio-scrubber-undo-bar/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.radio-interrupt-banner/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.runtime-entry-notice/);
});
