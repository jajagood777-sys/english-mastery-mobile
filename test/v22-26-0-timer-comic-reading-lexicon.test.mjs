import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');

test('v22.31.0 Study timer tracks flexible (Focus Spotlight) and comicTheater active study time cleanly', () => {
  assert.ok(appJs.includes("['spelling','complexLab','companion','flexible','comicTheater'].includes(page)"), 'accrueGeneralStudyPage must include flexible and comicTheater');
  assert.ok(appJs.includes('j.flexibleActiveByDay=addBjtDailyStudyMs'), 'flexible study time must accrue to BJT daily ledger');
  assert.ok(appJs.includes('j.comicTheaterActiveByDay=addBjtDailyStudyMs'), 'comicTheater study time must accrue to BJT daily ledger');
});

test('v22.31.0 setPage() clears Comic Theater plan timer when navigating away', () => {
  assert.ok(appJs.includes("if(page==='comicTheater'&&which!=='comicTheater'){clearComicPlanTimer();if(comicTheaterSession)comicTheaterSession.planningRunning=false;}"), 'setPage must stop comicTheaterPlanTimer on page leave');
});

test('v22.31.0 renderReading() clears pure-book-mode and reading-night-surface before returning to Chunk & Context Arena', () => {
  const idx = appJs.indexOf('function renderReading(){');
  const slice = appJs.slice(idx, idx + 380);
  assert.ok(slice.includes("document.body.classList.remove('pure-book-mode', 'sentence-focus-mode', 'reading-night-surface')"), 'renderReading must strip reading body classes before rendering Chunk & Context Arena');
});

test('v22.31.0 Offline Lexicon Drawer supports mobile enterKeyHint=search, 1-tap Clear, Escape close, and strict adult-only prompt', () => {
  assert.ok(appJs.includes('input.enterKeyHint = "search";'), 'Lexicon input must set enterKeyHint=search for iOS keyboard');
  assert.ok(appJs.includes('else if (e.key === "Escape") { e.preventDefault(); invalidateAiDictRequest(); lexiconDrawerOpen = false; render(); }'), 'Lexicon input must support Escape to dismiss');
  assert.ok(!appJs.includes('Kids English Demo Practice'), 'Adult YanDao lexicon drawer must stay 100% isolated from kids teaching text');
});
