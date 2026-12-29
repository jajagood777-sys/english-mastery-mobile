#!/usr/bin/env node
/**
 * scripts/contract-audit.mjs — YanDao v22.22.0
 * Zero-dependency static-PWA cross-module parity & WCAG 2.2 AA contract verifier.
 * Runs in Node >=18 ESM.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const swJs = read('sw.js');
const appJs = read('app.js');
const coreJs = read('core.mjs');
const indexHtml = read('index.html');
const pwaResilience = read('p2-pwa-resilience-backup-engine.mjs');

const failures = [];
const checks = [];

function check(name, ok, detail = '') {
  checks.push({ name, ok, detail });
  if (!ok) failures.push(`${name}: ${detail}`);
}

// 1. Extract ASSETS array from sw.js
const assetsMatch = swJs.match(/const\s+ASSETS\s*=\s*\[([\s\S]*?)\];/);
const swAssets = new Set();
if (assetsMatch) {
  for (const m of assetsMatch[1].matchAll(/['"]([^'"]+)['"]/g)) {
    swAssets.add(m[1]);
  }
}
check('sw-assets-parsed', swAssets.size >= 80, `parsed ${swAssets.size} assets`);

// 2. Every asset listed in sw.js exists on disk
const missingOnDisk = [];
for (const a of swAssets) {
  if (a === './') continue;
  const rel = a.replace(/^\.\//, '');
  if (!fs.existsSync(path.join(root, rel))) missingOnDisk.push(rel);
}
check('sw-assets-exist-on-disk', missingOnDisk.length === 0, missingOnDisk.join(', '));

// 3. Transitive local .mjs imports from app.js & core.mjs are precached in sw.js
const ALLOWLIST_NON_SW = new Set(['./audio-tasks.mjs']);
const visited = new Set();
const missingFromSw = new Set();
function walkImports(relFile) {
  if (visited.has(relFile)) return;
  visited.add(relFile);
  const full = path.join(root, relFile);
  if (!fs.existsSync(full)) return;
  const src = fs.readFileSync(full, 'utf8');
  for (const m of src.matchAll(/(?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"](\.\/[^'"]+\.mjs)['"]/g)) {
    const dep = m[1];
    if (!ALLOWLIST_NON_SW.has(dep) && !swAssets.has(dep)) {
      missingFromSw.add(dep);
    }
    walkImports(dep.replace(/^\.\//, ''));
  }
}
walkImports('app.js');
walkImports('core.mjs');
check('sw-transitive-mjs-parity', missingFromSw.size === 0, [...missingFromSw].join(', '));

// 4. Safe-mode cache reset preserves AUDIO_CACHE by default
const safePrefixOk = /cachePrefix\s*=\s*['"]english-cultivation-static-['"]/.test(pwaResilience);
check('safe-mode-preserves-audio-cache', safePrefixOk, 'cachePrefix must default to english-cultivation-static-');

// 5. Zero unguarded behavior: 'smooth' in app.js
const unguardedSmooth = (appJs.match(/behavior\s*:\s*['"]smooth['"]/g) || []).length;
check('reduced-motion-scroll-guard', unguardedSmooth === 0, `found ${unguardedSmooth} hardcoded behavior:'smooth' calls`);

// 6. Permanent SR live regions exist in index.html without hidden attribute
const hasSrPolite = /id="sr-polite"[^>]*role="status"/.test(indexHtml) && !/id="sr-polite"[^>]*\bhidden\b/.test(indexHtml);
const hasSrAssertive = /id="sr-assertive"[^>]*role="alert"/.test(indexHtml) && !/id="sr-assertive"[^>]*\bhidden\b/.test(indexHtml);
check('sr-live-regions-mounted', hasSrPolite && hasSrAssertive, 'sr-polite and sr-assertive must be mounted without hidden');

// 7. Night theme meta theme-color parity (no stale #07080b)
const staleThemeColor = /theme-color['"]\)\s*\.setAttribute\([^)]*#07080b/i.test(appJs) || /'#07080b'/.test(appJs);
check('night-theme-color-parity', !staleThemeColor, 'app.js still references stale #07080b theme-color');

const summary = {
  passed: failures.length === 0,
  totalChecks: checks.length,
  failedChecks: failures.length,
  failures
};
console.log(JSON.stringify(summary, null, 2));
if (failures.length > 0) process.exit(1);
