import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v20.8.30 Plan A: Listening stage hides the 4-radio sentence-style switcher and labels itself 听力精磨 / 听力盲听', () => {
  assert.match(appJs, /if\(s\.journeyStage==='listening'\|\|s\.scope==='listening'\|\|s\.scope==='today-listening'\)return el\('span',''\);/);
  assert.match(appJs, /isListenStage\?'听力精磨':modeLabel\(s\.mode\)/);
  assert.match(appJs, /听力盲听 · LISTENING/);
  assert.match(appJs, /if\(s\.journeyStage==='listening'&&!s\.sentenceStyle\)s\.sentenceStyle='listening';/);
});

test('v20.8.30 Plan A: Sentences stage only shows the 3 assembly modes (chunks, cloze, recall) without listening overlap', () => {
  assert.match(appJs, /const choices=s\.journeyStage==='sentences'\?\[\['chunks','语块拼句','点选语块免打字'\],\['cloze','句子填空','只填缺少的词'\],\['recall','整句回忆','写出完整句子'\]\]/);
  assert.match(swJs, /20\.8\.30/);
});
