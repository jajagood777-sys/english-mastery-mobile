import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const appJs = fs.readFileSync(path.join(rootDir, 'app.js'), 'utf8');
const phonicsMjs = fs.readFileSync(path.join(rootDir, 'p1-phonics-7day-sync.mjs'), 'utf8');
const stylesCss = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');

test('v22.59.2: stopActiveAudio detaches onended/onerror before clearing src and load()', () => {
  assert.match(
    appJs,
    /function stopActiveAudio\(\)\{if\(activeAudio\)\{activeAudio\.onended=null;activeAudio\.onerror=null;activeAudio\.pause\(\);activeAudio\.removeAttribute\('src'\);activeAudio\.load\(\);activeAudio=null;\}/
  );
});

test('v22.59.2: speakCompanionAudio and Comic Theater modelAudio route completion/errors through stop helpers', () => {
  assert.match(
    appJs,
    /a\.onended = \(\) => \{ if \(companionAudioEl === a\) stopCompanionAudio\(\); \};/
  );
  assert.match(
    appJs,
    /a\.onerror = \(\) => \{\s*if \(companionAudioEl === a\) stopCompanionAudio\(\);/
  );
  assert.match(
    appJs,
    /const modelAudio = new Audio\(modelAudioUrl\);\s*activeAudio = modelAudio;[\s\S]{0,400}modelAudio\.onended = \(\) => \{ if \(activeAudio === modelAudio\) stopActiveAudio\(\); \};\s*modelAudio\.onerror = fallbackToTts;/
  );
});

test('v22.59.2: createPhonics7DaySyncCard supports onCopyFallback for iOS Safari clipboard blocks', () => {
  assert.match(
    phonicsMjs,
    /export function createPhonics7DaySyncCard\(\{ onNotify, onCopyFallback, storage \} = \{\}\)/
  );
  assert.match(
    phonicsMjs,
    /copyFallbackFn\(sum\.nextDay\.blindQuizPrompt\)/
  );
  assert.match(
    appJs,
    /createPhonics7DaySyncCard\(\{ onNotify: notify, onCopyFallback: showHandoffCopyFallback \}\)/
  );
});

test('v22.59.2: renderListeningStudio syncs active playbackRate live and exposes aria-pressed on speed & step pills', () => {
  assert.match(
    appJs,
    /if\(activeAudio\)\{activeAudio\.playbackRate=r;if\('preservesPitch' in activeAudio\)activeAudio\.preservesPitch=true;\}/
  );
  assert.match(
    appJs,
    /if\(readingGeminiAudioEl\)\{readingGeminiAudioEl\.playbackRate=r;if\('preservesPitch' in readingGeminiAudioEl\)readingGeminiAudioEl\.preservesPitch=true;\}/
  );
  assert.match(
    appJs,
    /spBtn\.setAttribute\('aria-pressed',String\(active\)\);/
  );
  assert.match(
    appJs,
    /stBtn\.setAttribute\('aria-pressed', String\(curStep === st\.id\)\);/
  );
});

test('v22.59.2: core study & audio controls meet Apple HIG 44px touch targets', () => {
  assert.match(stylesCss, /\.audio-skip-btn\s*\{[^}]*min-height:\s*44px\s*!important;[^}]*min-width:\s*44px;/);
  assert.match(stylesCss, /\.yd-music-dock-btn\s*\{[^}]*min-height:\s*44px;/);
  assert.match(stylesCss, /\.vocab-word-actions\s+\.small-btn\s*\{[^}]*min-height:\s*44px\s*!important;/);
  assert.match(stylesCss, /\.speech-quick-row-single\s+\.btn\{[^}]*min-height:44px !important/);
});
