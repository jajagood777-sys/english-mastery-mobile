import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION } from '../core.mjs';
import { computeBurstProgress } from '../p2-uncapped-debt-engine.mjs';

const appJs = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const stylesCss = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
const swJs = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('v22.59.2 version parity across core.mjs, package.json, and sw.js', () => {
  assert.equal(APP_VERSION, '22.59.2');
  assert.equal(pkg.version, '22.59.2');
  assert.ok(swJs.includes("english-cultivation-static-v22.59.2"));
});

test('v22.59.2 Fix #1: beginJourneyStage checks pending chunkContextTasks before auto-skipping reading stage', () => {
  assert.ok(appJs.includes('const hasPendingCc=ccTasks.length>0&&Number(j.chunkContextIndex||0)<ccTasks.length;'));
  assert.ok(appJs.includes('if(!pending.length&&!hasPendingCc)'));
  assert.ok(appJs.includes('ccShowPaperReference=!hasPendingCc;'));
});

test('v22.59.2 Fix #2: Chunk & Context Arena tracks ccDraftTaskKey to prevent stale cross-pack leakage and adds Mode B Clear + Story Reading count', () => {
  assert.ok(appJs.includes("let ccDraftTaskKey = '';"));
  assert.ok(appJs.includes('if (ccDraftTaskKey !== _ccKey)'));
  assert.ok(appJs.includes('📖 Story Reading'));
  assert.ok(appJs.includes("btn('Clear', () => { ccBlankSelections = {};"));
});

test('v22.59.2 Fix #3: styles.css replaces prefers-color-scheme on .cc-* with html[data-theme="night"] parity & 44px touch ergonomics', () => {
  assert.ok(stylesCss.includes('html[data-theme="night"] .cc-blank-pill'));
  assert.ok(stylesCss.includes('html[data-theme="night"] .cc-switch-pill'));
  assert.ok(stylesCss.includes('html[data-theme="night"] .cc-chip'));
  assert.ok(stylesCss.includes('html[data-theme="night"] .yd-cohesion-strip'));
  assert.ok(stylesCss.includes('.cc-chip { min-height: 44px; touch-action: manipulation; }'));
  assert.ok(!stylesCss.includes('body[data-theme="night"]'));
});

test('v22.59.2 UX Feature: Smart Vocab renders 10-card Momentum Burst strip with Pause & Save checkpoint for uncapped packs (>20 words)', () => {
  assert.ok(appJs.includes('yd-vocab-burst-strip'));
  assert.ok(appJs.includes("btn('Pause & Save'"));
  assert.ok(stylesCss.includes('html[data-theme="night"] .yd-vocab-burst-strip'));
  const bp = computeBurstProgress(14, 120, 10);
  assert.equal(bp.currentBurstNumber, 2);
  assert.equal(bp.inBurstDone, 4);
  assert.equal(bp.remainingCount, 106);
  assert.ok(bp.label.includes('Burst #2'));
});

test('v22.59.2 CI Guard: setPage remains strictly synchronous without document.startViewTransition', () => {
  assert.ok(!appJs.includes('document.startViewTransition'));
});
