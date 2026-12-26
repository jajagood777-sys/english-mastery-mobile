import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.10.0 Plan A: Listening stage hides the 4-radio sentence-style switcher and labels itself 听力精磨 / 听力盲听', () => {
  assert.match(appJs, /if\(s\.journeyStage==='listening'\|\|s\.scope==='listening'\|\|s\.scope==='today-listening'\)return el\('span',''\);/);
  assert.match(appJs, /isListenStage\?"Listening":modeLabel\(s\.mode\)/);
  assert.match(appJs, /"LISTENING"/);
  assert.match(appJs, /if\(s\.journeyStage==='listening'&&!s\.sentenceStyle\)s\.sentenceStyle='listening';/);
});

test('v22.10.0 Plan A: Sentences stage only shows the 3 assembly modes (chunks, cloze, recall) without listening overlap', () => {
  assert.match(appJs, /const choices=s\.journeyStage==='sentences'\?\[\['chunks',"Chunk Assembly","Tap chunks—no typing"\],\['cloze',"Sentence Cloze","Fill missing word only"\],\['recall',"Full-Sentence Recall","Write the full sentence"\]\]/);
  assert.match(swJs, /22\.10\.0/);
});
