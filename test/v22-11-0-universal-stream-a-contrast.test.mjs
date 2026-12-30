import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  BUILTIN_STREAM_A_CONTRAST_BANK,
  computeContrastDiff,
  detectLiveDraftContrast,
  resolveContrastSurgeryForItem
} from '../p2-stream-a-contrast.mjs';
import { APP_VERSION, normalizeListeningDiagnostics } from '../core.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

test('v22.40.0: APP_VERSION and Service Worker cache lock match 22.40.0', () => {
  assert.equal(APP_VERSION, '22.40.0');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(sw.includes('english-cultivation-static-v22.40.0'));
  assert.ok(sw.includes('p2-stream-a-contrast.mjs'));
});

test('v22.40.0: computeContrastDiff computes char-level spelling diffs and word-level sentence diffs', () => {
  const charDiff = computeContrastDiff('copacity', 'capacity');
  assert.equal(charDiff.mode, 'char');
  assert.ok(charDiff.leftTokens.some((t) => t.kind === 'del' && t.text === 'o'));
  assert.ok(charDiff.rightTokens.some((t) => t.kind === 'add' && t.text === 'a'));

  const wordDiff = computeContrastDiff(
    'Universities should make more research on clean energy.',
    'Universities should conduct more research on clean energy.'
  );
  assert.equal(wordDiff.mode, 'word');
  assert.ok(wordDiff.leftTokens.some((t) => t.kind === 'del' && t.text === 'make'));
  assert.ok(wordDiff.rightTokens.some((t) => t.kind === 'add' && t.text === 'conduct'));
});

test('v22.40.0: resolveContrastSurgeryForItem works across Stages 1, 2, 3, 5, and 7', () => {
  // Stage 1: registry lookup by target word
  const s1 = resolveContrastSurgeryForItem({ target: 'parallel', knowledgeTrack: 'vocab' }, { stage: 'stage1' });
  assert.ok(s1 && s1.atomicCode === 'W008-A');
  assert.ok(s1.leftTokens.length > 0 && s1.rightTokens.length > 0);

  // Stage 2: live spelling slip char-level diff
  const s2 = resolveContrastSurgeryForItem({ target: 'capacity' }, { stage: 'stage2', userAnswer: 'copacity', isWrong: true });
  assert.ok(s2 && s2.mode === 'char' && s2.source === 'live_spelling_slip');
  assert.equal(s2.leftLabel, 'Your Spelling');
  assert.equal(s2.rightLabel, 'Target Spelling');

  // Stage 3: explicit sideBySideSurgery
  const s3 = resolveContrastSurgeryForItem(
    {
      atomic_code: 'G007',
      knowledgeTrack: 'grammar',
      sideBySideSurgery: {
        original: 'Not only reviewing saved time, but also built confidence.',
        upgraded: 'Not only did reviewing save time, but it also built confidence.',
        fixCue: 'Invert after Not only.'
      }
    },
    { stage: 'stage3', isWrong: true }
  );
  assert.ok(s3 && s3.source === 'explicit_card' && s3.dimension === 'grammar');

  // Stage 5: live weak-form listening miss contrast
  const s5 = resolveContrastSurgeryForItem(
    { text: 'He refused to concede control to the veteran sellers.' },
    { stage: 'stage5', userAnswer: 'He refused to conceal control to the veteran sellers.', isWrong: true }
  );
  assert.ok(s5 && s5.source === 'live_listening_slip');
  assert.ok(s5.leftTokens.some((t) => t.kind === 'del' && t.text === 'conceal'));
  assert.ok(s5.rightTokens.some((t) => t.kind === 'add' && t.text === 'concede'));

  // Stage 7: live Transfer draft detector catches Writing Defense slips
  const s7 = resolveContrastSurgeryForItem({}, { stage: 'stage7', userAnswer: 'The price dropped sharply, however, profits stayed steady.' });
  assert.ok(s7 && s7.source === 'live_draft_detector' && s7.atomicCode === 'W010');
  assert.ok(s7.upgraded.includes('; however,'));
});

test('v22.40.0: detectLiveDraftContrast catches multiple recurring slips cleanly', () => {
  const hit1 = detectLiveDraftContrast('Even though they offered a deal, but he refused.');
  assert.ok(hit1 && hit1.atomicCode === 'VLOG_07');
  assert.equal(/\bbut\b/i.test(hit1.upgraded), false);

  const hit2 = detectLiveDraftContrast('Many learners met a plateau after three months.');
  assert.ok(hit2 && hit2.atomicCode === 'C032');
  assert.ok(hit2.upgraded.includes('hit a plateau'));

  assert.equal(detectLiveDraftContrast('He made steady progress every day.'), null);
});

test('v22.40.0: core.mjs preserves sideBySideSurgery on listening diagnostics & CSS has zero strikethroughs', () => {
  const rows = normalizeListeningDiagnostics([
    {
      id: 'ld-1',
      prompt: 'Check weak form',
      side_by_side_surgery: {
        original: 'He caught a flu.',
        upgraded: 'He caught the flu.',
        fix_cue: 'Use the flu.'
      }
    }
  ]);
  assert.equal(rows[0].sideBySideSurgery.upgraded, 'He caught the flu.');

  const css = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
  const idx = css.indexOf('.yd-contrast-surgery');
  assert.ok(idx > 0);
  const contrastBlock = css.slice(idx);
  assert.equal(contrastBlock.includes('line-through'), false);
  assert.ok(BUILTIN_STREAM_A_CONTRAST_BANK.length >= 12);
});
