import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION } from '../core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const coreJs = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255
  ];
}
function relLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(c => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrastRatio(hex1, hex2) {
  const l1 = relLuminance(hex1);
  const l2 = relLuminance(hex2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test('v22.52.0 version lock and Editorial Warm Paper theme-color sync', () => {
  assert.equal(APP_VERSION, '22.52.0');
  assert.match(indexHtml, /<meta name="theme-color" content="#f6f4ef">/);
  assert.match(appJs, /metaTheme\.setAttribute\('content',night\?'#0b0d0e':'#f6f4ef'\)/);
  assert.match(appJs, /toggleBtn\.setAttribute\('aria-pressed',String\(night\)\)/);
});

test('v22.52.0 Pillar 1 & 3 Editorial Alabaster & Obsidian Jade palette passes WCAG AA/AAA contrast', () => {
  assert.match(css, /v22\.52\.0 Designer-Grade Full-Site Visual Overhaul/);
  assert.match(css, /--font-display:/);
  assert.match(css, /--theme-bg:\s*#f6f4ef;/);
  assert.match(css, /--accent:\s*#14532d;/);
  assert.match(css, /--theme-bg:\s*#0b0d0e;/);
  assert.match(css, /--accent:\s*#34d399;/);

  // Automated WCAG Contrast Verification (Day & Night)
  assert.ok(contrastRatio('#141413', '#f6f4ef') >= 14, 'Day primary ink on Warm Paper must exceed AAA');
  assert.ok(contrastRatio('#5e5c56', '#ffffff') >= 6.0, 'Day muted text on card must exceed AA');
  assert.ok(contrastRatio('#14532d', '#ffffff') >= 8.0, 'Day Botanical Jade accent on card must exceed AAA');
  assert.ok(contrastRatio('#f2efe9', '#0b0d0e') >= 15, 'Night warm bone ink on Obsidian must exceed AAA');
  assert.ok(contrastRatio('#34d399', '#15181b') >= 8.0, 'Night luminous jade on dark card must exceed AAA');
});

test('v22.52.0 Pillar 2 Vercel Web Design Guidelines: focus-visible, text-wrap, tabular-nums, reduced-motion', () => {
  assert.match(css, /:where\(a, button, input, select, textarea, \[tabindex\]\):focus-visible/);
  assert.match(css, /outline:\s*2px solid var\(--accent\);/);
  assert.match(css, /text-wrap:\s*balance;/);
  assert.match(css, /font-variant-numeric:\s*tabular-nums;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test('v22.52.0 BJT fsrs6ShadowReview alignment, Reports mode filter & pagination, Library Clear button', () => {
  assert.match(coreJs, /const todayKey = dateKeyInTimeZone\(nowDate\);/);
  assert.match(coreJs, /const lastKey = dateKeyInTimeZone\(lastDate\);/);
  assert.match(appJs, /yd-reports-filter-row/);
  assert.match(appJs, /yd-report-filter-chip/);
  assert.match(appJs, /search\.enterKeyHint='search'/);
  assert.match(appJs, /const clearLibBtn=btn\('Clear'/);
});
