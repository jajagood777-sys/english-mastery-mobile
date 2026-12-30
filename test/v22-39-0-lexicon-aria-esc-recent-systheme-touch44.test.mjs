import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const appJs = fs.readFileSync(path.join(rootDir, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(rootDir, 'styles.css'), 'utf8');

test('v22.40.0: closeLexiconDrawer clears debounced timer, invalidates AI request, and wires Escape + WAI-ARIA dialog', () => {
  assert.match(
    appJs,
    /function closeLexiconDrawer\(\)\s*\{\s*if \(lexiconDrawerDictTimer\) \{ clearTimeout\(lexiconDrawerDictTimer\); lexiconDrawerDictTimer = null; \}\s*invalidateAiDictRequest\(\);\s*lexiconDrawerOpen = false;\s*render\(\);\s*\}/
  );
  assert.match(
    appJs,
    /else if \(e\.key === "Escape" && lexiconDrawerOpen\) \{ e\.preventDefault\(\); closeLexiconDrawer\(\); \}/
  );
  assert.match(
    appJs,
    /panel\.setAttribute\("role", "dialog"\);\s*panel\.setAttribute\("aria-modal", "true"\);\s*panel\.setAttribute\("aria-label", "English Dictionary and AI Coach"\);/
  );
});

test('v22.40.0: system theme prefers-color-scheme change listener auto-syncs Day/Night mode', () => {
  assert.match(
    appJs,
    /const _sysThemeMq = window\.matchMedia\('\(prefers-color-scheme: dark\)'\);[\s\S]{0,260}if \(\(data\?\.settings\?\.theme \|\| 'system'\) === 'system'\) applyTheme\(\);/
  );
});

test('v22.40.0: Lexicon Drawer records and renders Recent Lookups strip with Day + Night styling', () => {
  assert.match(
    appJs,
    /function recordLexiconRecentQuery\(q\)/
  );
  assert.match(
    appJs,
    /const recentStrip = div\("yd-lexicon-recent-strip"\);/
  );
  assert.match(stylesCss, /\.yd-lexicon-recent-strip\s*\{/);
  assert.match(stylesCss, /html\[data-theme="night"\]\s+\.yd-lexicon-recent-chip\s*\{/);
});

test('v22.40.0: remaining tab & filter controls meet Apple HIG 44px touch targets', () => {
  assert.match(stylesCss, /\.radio-view-tab\s*\{\s*min-height:\s*44px;/);
  assert.match(stylesCss, /\.yd-report-filter-chip\s*\{\s*min-height:\s*44px;/);
  assert.match(stylesCss, /\.complex-stage-tabs\.is-segmented\s+\.complex-seg-btn\s*\{[^}]*min-height:\s*44px;/);
  assert.match(stylesCss, /\.comic-theater-mode-pill\s*\{[^}]*min-height:\s*44px;/);
});
