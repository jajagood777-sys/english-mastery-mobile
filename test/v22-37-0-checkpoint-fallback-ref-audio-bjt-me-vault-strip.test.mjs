import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectDailyStudyActivityMap } from '../p2-flagship-v21.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const coreMjs = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.45.0 version markers aligned across package.json, core.mjs, app.js, and sw.js', () => {
  assert.equal(pkg.version, '22.45.0');
  assert.match(coreMjs, /22\.45\.0/);
  assert.match(appJs, /22\.45\.0/);
  assert.match(swJs, /22\.45\.0/);
});

test('v22.45.0 playReferenceAudio cleans up via stopLocalAudio on end, error, and play rejection', () => {
  assert.match(
    appJs,
    /function playReferenceAudio\(url,text=''\)\{[\s\S]*?audio\.onended=\(\)=>\{if\(activeLocalAudio===audio\)stopLocalAudio\(\);\};audio\.onerror=\(\)=>\{if\(activeLocalAudio===audio\)stopLocalAudio\(\);[\s\S]*?audio\.play\(\)\.catch\(\(\)=>\{if\(activeLocalAudio===audio\)stopLocalAudio\(\);/
  );
});

test('v22.45.0 copyStageCheckpointMarkdown uses showHandoffCopyFallback when clipboard is blocked', () => {
  assert.match(
    appJs,
    /async function copyStageCheckpointMarkdown\(stageKey\)\{[\s\S]*?if\(!navigator\.clipboard\?\.writeText\)throw Error\('Clipboard unsupported'\);[\s\S]*?else\{showHandoffCopyFallback\(text\);\}/
  );
});

test('v22.45.0 p2-flagship-v21 default date fallback uses BJT (+08:00) instead of UTC', () => {
  // 2026-12-30T18:30:00Z is 2026-12-31 02:30 BJT
  const map = collectDailyStudyActivityMap({
    sessions: [{ endedAt: '2026-12-30T18:30:00Z', activeMs: 120000, count: 4 }]
  });
  assert.equal(map.has('2026-12-31'), true);
  assert.equal(map.has('2026-12-30'), false);
});

test('v22.45.0 renderMore adds Local Vault Status Strip, semantic button types, and Day/Night CSS parity', () => {
  assert.match(appJs, /const vaultStrip=div\('yd-vault-status-strip'\);/);
  assert.match(appJs, /const radioTile=el\('button','','mode-card feature-card'\);radioTile\.type='button';/);
  assert.match(appJs, /const compTile=el\('button','','mode-card feature-card'\);compTile\.type='button';/);
  assert.match(stylesCss, /\.yd-vault-status-strip\s*\{/);
  assert.match(stylesCss, /html\[data-theme="night"\]\s+\.yd-vault-stat\s*\{/);
});
