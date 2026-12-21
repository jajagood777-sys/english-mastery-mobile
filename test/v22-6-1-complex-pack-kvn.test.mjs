import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractSpeechComplexDrills } from '../complex-imitation.mjs';
import { mergeBackupState, buildBattleReport } from '../core.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('v22.6.1: Stage 7 Complex Sentences defaults to pack drills with minimalist K/V/N auto-advance flow', () => {
  const appSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assert.match(appSrc, /let complexTodaySpeechMode = true;/, 'must default to pack-first Today Speech Drills');
  assert.match(appSrc, /mergeBuiltinSurgerySpeeches\(journeySpeeches\(\)\)/, 'must pull active pack speeches first');
  assert.match(appSrc, /function rateComplexDrill\(drill, rating\)/, 'must implement K/V/N rating persistence');
  assert.match(appSrc, /K · Know/, 'must render K · Know button');
  assert.match(appSrc, /V · Vague/, 'must render V · Vague button');
  assert.match(appSrc, /N · Retry/, 'must render N · Retry button');
  assert.match(appSrc, /complex-record-drawer/, 'recording controls should be tucked into clean collapsible drawer');
  assert.match(appSrc, /More Tools · Frame Library/, 'secondary tools should live inside collapsed drawer');
});

test('v22.6.1: extractSpeechComplexDrills prioritizes Side-by-Side Surgery upgraded sentences', () => {
  const drills = extractSpeechComplexDrills([
    {
      id: 'c039',
      title: 'C039 Smartphone Ban',
      surgery: {
        rows: [
          {
            original: 'Phone ban is good because students focus.',
            upgraded: 'Although a strict ban may seem inconvenient, it prevents digital distraction and sustains deep focus.'
          }
        ]
      },
      scriptEn: 'While some critics worry about emergencies, schools can easily provide landline contact points.'
    }
  ]);
  assert.ok(drills.length >= 2, 'should extract both surgery upgraded sentence and script sentence');
  assert.match(drills[0].sentence, /Although a strict ban may seem inconvenient/);
});

test('v22.6.1: complexLabProgress K/V/N ratings persist across mergeBackupState and buildBattleReport', () => {
  const ratings = {
    'speech-complex-c039-1': { rating: 'K', at: '2026-12-21T02:00:00Z', frameId: 'concession' },
    'speech-complex-c039-2': { rating: 'V', at: '2026-12-21T02:01:00Z', frameId: 'contrast' },
    'speech-complex-c039-3': { rating: 'N', at: '2026-12-21T02:02:00Z', frameId: 'cause_result' }
  };
  const merged = mergeBackupState(
    { items: [], attempts: [], sessions: [], reports: [], complexLabProgress: { doneIds: ['speech-complex-c039-1'], entries: [], ratings: { 'speech-complex-c039-1': ratings['speech-complex-c039-1'] }, todayDate: '2026-12-21', todayCount: 1 } },
    { items: [], attempts: [], sessions: [], reports: [], complexLabProgress: { doneIds: [], entries: [], ratings: { 'speech-complex-c039-2': ratings['speech-complex-c039-2'], 'speech-complex-c039-3': ratings['speech-complex-c039-3'] }, todayDate: '2026-12-21', todayCount: 1 } }
  );
  assert.equal(Object.keys(merged.complexLabProgress.ratings).length, 3);
  assert.equal(merged.complexLabProgress.ratings['speech-complex-c039-2'].rating, 'V');

  const report = buildBattleReport({
    session: { id: 's1', startedAt: '2026-12-21T02:00:00Z', completedAt: '2026-12-21T02:10:00Z' },
    attempts: [],
    complexLabProgress: merged.complexLabProgress
  });
  assert.equal(report.complex_imitation_evidence.k_count, 1);
  assert.equal(report.complex_imitation_evidence.v_count, 1);
  assert.equal(report.complex_imitation_evidence.n_count, 1);
});

test('v22.6.1: styles.css includes K/V/N minimalist styles with night-mode parity', () => {
  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  assert.match(css, /\.complex-kvn-bar\s*\{/);
  assert.match(css, /\.complex-kvn-btn\.is-k\s*\{/);
  assert.match(css, /html\[data-theme="night"\]\s*\.complex-kvn-btn\.is-k/);
});
