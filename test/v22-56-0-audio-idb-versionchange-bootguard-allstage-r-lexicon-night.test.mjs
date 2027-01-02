import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
const speechClips = fs.readFileSync(path.join(ROOT, 'speech-clips.mjs'), 'utf8');
const aiTutor = fs.readFileSync(path.join(ROOT, 'ai-tutor.mjs'), 'utf8');
const bootGuard = fs.readFileSync(path.join(ROOT, 'boot-guard.js'), 'utf8');

test('v22.59.2 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.59\.2/);
  assert.match(swJs, /22\.59\.2/);
});

test('v22.59.2 speech-clips.mjs and ai-tutor.mjs attach onversionchange handlers completing 100% repo-wide IDB safety', () => {
  assert.match(speechClips, /d\.onversionchange=\(\)=>\{try\{d\.close\(\);\}catch\{\}\};/);
  assert.match(aiTutor, /d\.onversionchange = \(\) => \{ try \{ d\.close\(\); \} catch \{\} \};/);
});

test('v22.59.2 boot-guard.js waits 6000ms and checks document.readyState === complete to avoid slow-network false resets', () => {
  assert.match(bootGuard, /if \(document\.readyState !== 'complete'\) return;/);
  assert.match(bootGuard, /\}, 6000\);/);
});

test('v22.59.2 universal R shortcut covers transfer, transferPractice, speech, and storyPractice stages', () => {
  assert.match(appJs, /page === "transfer" \|\| page === "transferPractice" \|\| page === "speech" \|\| page === "storyPractice"/);
  assert.match(appJs, /\^\(\?:🔊\|▶\\s\*Read Aloud\)/);
});

test('v22.59.2 global Night Mode styling covers .lexicon-drawer-backdrop, .lexicon-drawer-panel, and drawer inputs', () => {
  assert.match(stylesCss, /html\[data-theme="night"\] \.lexicon-drawer-backdrop\s*\{/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.lexicon-drawer-panel\s*\{[\s\S]{0,160}color:\s*#f1f5f9;/);
  assert.match(stylesCss, /html\[data-theme="night"\] \.lexicon-drawer-panel input\s*\{/);
});
