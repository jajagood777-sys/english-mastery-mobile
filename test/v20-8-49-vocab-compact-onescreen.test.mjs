import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('v20.8.49: vocab stage uses compact 1-line header, hides routine definition boilerplate, and places Stream A button in word header', () => {
  const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const cssSrc = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(appSrc, /vocab-stage-header is-compact-mobile/);
  assert.match(appSrc, /isRoutineDefPrompt/);
  assert.match(appSrc, /vocab-word-header is-compact-word-head/);
  assert.match(appSrc, /toolsBody\.append\(vocabMetaRow\)/);
  assert.match(cssSrc, /v20\.8\.49 Mobile One-Screen Vocab Compact Layout/);
  assert.match(cssSrc, /\.vocab-stage-header\.is-compact-mobile/);
});
