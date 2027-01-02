import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION } from '../core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const aiTutorJs = fs.readFileSync(path.join(root, 'ai-tutor.mjs'), 'utf8');
const speechClipsJs = fs.readFileSync(path.join(root, 'speech-clips.mjs'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.59.2 version lock', () => {
  assert.equal(APP_VERSION, '22.59.2');
});

test('v22.59.2 speech-clips.mjs and ai-tutor.mjs complete 100% IDB onblocked, tx.onabort, and db.close() hygiene', () => {
  assert.match(speechClipsJs, /req\.onblocked=/);
  assert.ok((speechClipsJs.match(/tx\.onabort=/g) || []).length >= 4, 'speech-clips.mjs must guard transactions with tx.onabort');
  assert.ok((aiTutorJs.match(/tx\.onabort\s*=/g) || []).length >= 6, 'ai-tutor.mjs must guard all 6 TTS cache transactions with tx.onabort');
  assert.ok((aiTutorJs.match(/db\.close\(\)/g) || []).length >= 12, 'ai-tutor.mjs must close IDB connections cleanly on completion/error/abort');
});

test('v22.59.2 bindModalDismiss adds WAI-ARIA dialog attributes and restores trigger focus on close', () => {
  assert.match(appJs, /const prevFocus=document\.activeElement;backdrop\.setAttribute\('role','dialog'\);backdrop\.setAttribute\('aria-modal','true'\);/);
  assert.match(appJs, /try\{prevFocus\?\.focus\?\.\(\);\}catch\{\}/);
});

test('v22.59.2 Reading Scroll-to-Top FAB upgraded to 44x44px HIG touch target with Day/Night editorial tokens', () => {
  assert.match(css, /v22\.59\.2 Reading Scroll-to-Top FAB/);
  assert.match(css, /\.reading-top-fab\s*\{[\s\S]*?min-width:\s*44px;[\s\S]*?min-height:\s*44px;/);
  assert.match(css, /html\[data-theme="night"\] \.reading-top-fab/);
});
