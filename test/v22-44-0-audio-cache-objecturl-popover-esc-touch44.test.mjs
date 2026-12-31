import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.48.0 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.48\.0/);
  assert.match(swJs, /22\.48\.0/);
});

test('v22.48.0 geminiAudioCache uses LRU-evicting putGeminiAudioCache and URL-revoking clearGeminiAudioCache', () => {
  assert.match(appJs, /function putGeminiAudioCache\(k,url\)\{[\s\S]{0,360}URL\.revokeObjectURL\(oldestUrl\)/);
  assert.match(appJs, /function clearGeminiAudioCache\(\)\{for\(const u of geminiAudioCache\.values\(\)\)\{if\(u\)try\{URL\.revokeObjectURL\(u\);\}catch\{\}\}geminiAudioCache\.clear\(\);\}/);
  const clearCalls = appJs.match(/clearGeminiAudioCache\(\);/g) || [];
  assert.ok(clearCalls.length >= 2, 'Both Clear Cloud Cache and Clear Voice Cache (plus lifecycle cleanup) must revoke ObjectURLs');
  const putCalls = appJs.match(/putGeminiAudioCache\(cacheKey,url\);/g) || [];
  assert.equal(putCalls.length, 2, 'Both IDB restore and fresh cloud synthesis must enforce LRU cap');
});

test('v22.48.0 comicTheaterImageUrlCache revokes prior URL before reassigning on rapid renders', () => {
  assert.match(appJs, /if \(comicTheaterImageUrlCache\[cacheKey\]\) \{ try \{ URL\.revokeObjectURL\(comicTheaterImageUrlCache\[cacheKey\]\); \} catch \{\} \}\s*comicTheaterImageUrlCache\[cacheKey\] = URL\.createObjectURL\(blob\);/);
});

test('v22.48.0 reading word popover supports Escape dismiss, WAI-ARIA role=dialog, and setPage cleanup', () => {
  assert.match(appJs, /e\.key === "Escape" && readingPopoverState\)\s*\{\s*e\.preventDefault\(\);\s*readingPopoverLookupSeq\+\+;\s*readingPopoverState = null;\s*render\(\);\s*\}/);
  assert.match(appJs, /pop\.id='yd-reading-word-popover';\s*pop\.setAttribute\('role','dialog'\);\s*pop\.setAttribute\('aria-label','Word definition'\);/);
  assert.match(appJs, /clearReadingPopoverGuard\(\);if\(readingPopoverState\)\{readingPopoverLookupSeq\+\+;readingPopoverState=null;\}/);
});

test('v22.48.0 Harvest, Cross-Link, Popover Dict, and Chunk Builder chips enforce 44px Apple HIG touch targets', () => {
  assert.match(stylesCss, /\.harvest-chip,\s*\.cross-link-chip,\s*\.reading-dict-mini-link,\s*\.cc-chip\s*\{[\s\S]{0,160}min-height:\s*44px;/);
});
