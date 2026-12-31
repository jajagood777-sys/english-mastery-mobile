import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION } from '../core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');

test('v22.42.0 version lock', () => {
  assert.equal(APP_VERSION, '22.42.0');
});

test('v22.42.0 revokes previous speechObjectUrl before reassigning and cleans up probeAudioDurationSec Audio element', () => {
  assert.match(appJs, /if\(speechObjectUrl\)\{try\{URL\.revokeObjectURL\(speechObjectUrl\);\}catch\{\} speechObjectUrl=null;\}\s*speechObjectUrl=URL\.createObjectURL\(blob\);/);
  assert.match(appJs, /a\.onloadedmetadata = null;\s*a\.onerror = null;\s*try \{ a\.src = ''; \} catch \{\}/);
});

test('v22.42.0 showStaleConflictDraftDialog uses async clipboard writeText with iOS fallback notice', () => {
  assert.match(appJs, /btn\('Copy Draft',async\(\)=>\{try\{if\(!navigator\.clipboard\?\.writeText\)throw Error\('Clipboard unavailable'\);await navigator\.clipboard\.writeText\(draftSnapshot\);notify\("Draft copied\."\);\}catch\{area\.focus\(\);area\.select\(\);notify\("Auto-copy blocked on iOS: draft is selected—tap Copy\."\);\}\}/);
});

test('v22.42.0 Pocket Radio top icons and footer controls meet 44x44px Apple HIG touch target', () => {
  assert.match(css, /v22\.42\.0 Apple HIG 44x44px touch targets/);
  assert.match(css, /\.yd-apple-top-icon\s*\{[\s\S]*?min-width:\s*44px;[\s\S]*?min-height:\s*44px;/);
  assert.match(css, /\.footer \.theme-toggle\s*\{[\s\S]*?min-width:\s*44px;[\s\S]*?min-height:\s*44px;/);
});
