import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(ROOT, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');

test('v22.59.2 version stamp synced in app.js and sw.js', () => {
  assert.match(appJs, /22\.59\.2/);
  assert.match(swJs, /22\.59\.2/);
});

test('v22.59.2 icon-only navigation and popover close buttons carry explicit aria-label attributes', () => {
  assert.match(appJs, /cxPrevBtn\.setAttribute\('aria-label', 'Previous sentence'\);/);
  assert.match(appJs, /cxNextBtn\.setAttribute\('aria-label', 'Next sentence'\);/);
  assert.match(appJs, /ariaLabel:'Previous focus sentence'/);
  assert.match(appJs, /ariaLabel:'Next focus sentence'/);
  assert.match(appJs, /popCloseBtn\.setAttribute\('aria-label','Close word definition'\);/);
});

test('v22.59.2 Smart Vocab Enter shortcut advances primary CTA after grading when no option awaits', () => {
  assert.match(appJs, /e\.key === "Enter" && !e\.metaKey && !e\.ctrlKey && !e\.altKey && !radioOpen && !lexiconDrawerOpen && !readingPopoverState && \(page === "vocabulary" \|\| page === "vocab"\)[\s\S]{0,220}vocab-option-btn:not\(:disabled\)"\)\.length === 0/);
});

test('v22.59.2 Reading Popover close, Complex nav arrows & Focus steppers enforce 44px touch targets', () => {
  assert.match(stylesCss, /\.reading-popover-close,\s*\.complex-nav-arrow,\s*\.focus-nav-btn\s*\{[\s\S]{0,120}min-width:\s*44px;\s*min-height:\s*44px;/);
});

test('v22.59.2 Night Mode contrast override applied to .focus-counter-pill', () => {
  assert.match(stylesCss, /html\[data-theme="night"\] \.focus-counter-pill\s*\{[\s\S]{0,120}color:\s*#5eead4;/);
});
