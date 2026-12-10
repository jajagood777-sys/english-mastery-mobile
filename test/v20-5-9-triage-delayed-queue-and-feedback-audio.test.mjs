import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');

test('v20.8.43: vocabularyDelayedQueue only hijacks when vocabTriageFilter is all, and triage buttons jump cleanly from 0 or resume unanswered', () => {
  assert.match(appJs, /const dueDelayedIdx=vocabTriageFilter==='all'\?j\.vocabularyDelayedQueue\.findIndex/);
  assert.match(appJs, /vocabTriageFilter = 'wakeup';\s*const idxWake = findNextTriageIndex\(0\);/);
  assert.match(appJs, /vocabTriageFilter = 'all';\s*const idxAll = findNextUnansweredVocabIndex/);
});

test('v20.8.43: speakFeedback uses unlocked naturalSpeechPlayer on exact Kokoro clips [targetWord, ex] instead of concatenated line', () => {
  assert.match(appJs, /const segs=\[targetWord,ex\]\.filter\(Boolean\);\s*if\(segs\.length\)\{\s*await speakNaturalOrDevice\(segs\[0\],segs\);/);
});
