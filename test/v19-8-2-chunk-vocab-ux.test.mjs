import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('v22.40.0 Chunk Assembly resets chunkPickIds in grade() and guards empty submit from skipping', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /s\.index\+\+;s\.step=null;s\.draft='';s\.chunkPickIds=\[\];/);
  assert.match(app, /Tap chunks below to build the sentence, or tap 'Skip & Reveal'\./);
  assert.match(app, /Assembled \(\$\{pickedObjs\.length\} \/ \$\{chunkPack\.shuffled\.length\} chunks/);
});

test('v22.40.0 Vocab progress no longer auto-loops misleading 15-word warm-up counter', () => {
  const app = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /if\(!vocabBatchTargetCount&&tasks\.length>20\)vocabBatchTargetCount=/);
  assert.doesNotMatch(app, /本组热身剩/);
  assert.match(app, /\$\{batchLeft\} left in burst/);
});

test('v22.40.0 Chunk Assembly strictly resets chunkPickIds in grade() and guards by chunkItemId per item', () => {
  const appSrc = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const gradeLine = appSrc.split('\n').find(l => l.startsWith('function grade('));
  assert.ok(gradeLine && gradeLine.includes('s.chunkPickIds=[]') && gradeLine.includes('s.chunkItemId=null'), 'grade() must reset s.chunkPickIds and s.chunkItemId on every item transition');
  assert.ok(appSrc.includes('s.chunkItemId!==item.id'), 'buildSentenceQuestion must reset s.chunkPickIds whenever item.id changes');
});
