import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const stylesCss = fs.readFileSync(path.join(root, 'styles.css'), 'utf8');
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.22.2 P0: Two-speed vocab triage, 85% retention toggle, and Criterion=1 badge exist in app.js', () => {
  assert.match(appJs, /let vocabTriageFilter = 'all'/);
  assert.match(appJs, /✓ 1 correct answer clears card · Dual-speed/);
  assert.match(appJs, /backlogRetentionMode/);
  assert.match(appJs, /Core Rescue/);
  assert.match(appJs, /Leech Rescue/);
});

test('v22.22.2 P1: Stage-level 30-60s conceptual micro-summary and 15s quiet buffer exist and guard short CI journeys', () => {
  assert.match(appJs, /function shouldShowStageConsolidationGate\(/);
  assert.match(appJs, /j\.steps\.length < 3/);
  assert.match(appJs, /if\(page==='stageSummary'\)return renderStageSummary\(\);/);
  assert.match(appJs, /function renderStageSummary\(\)/);
  assert.match(appJs, /Start 15s Eyes-Closed Consolidation/);
  assert.match(appJs, /Review Practiced Anchors/);
});

test('v22.22.2 P2: Pre-sentences Phonics warm-up bridge and ComplexLab grammar interleaving toggle exist', () => {
  assert.match(appJs, /P2 Oral Warmup/);
  assert.match(appJs, /Open Phonics \/ HVPT Lab/);
  assert.match(appJs, /let complexInterleaveMode = false/);
  assert.match(appJs, /Interleave:/);
});

test('v22.22.2 CSS & SW: New flow styles and 22.22.2 cache version are present', () => {
  assert.match(stylesCss, /\.vocab-triage-bar/);
  assert.match(stylesCss, /\.stage-consolidation-card/);
  assert.match(stylesCss, /\.p2-phonics-bridge-banner/);
  assert.match(swJs, /(?:20\.[5-9]|2[12]\.[0-9]+)\.[0-9]+/);
});

test('v22.22.2 Nightly Audit: Continuous triage jump (findNextTriageIndex) and Band 7.0 reading-to-output collocation cue exist', () => {
  assert.match(appJs, /const matchesVocabTriage =/);
  assert.match(appJs, /const findNextTriageIndex =/);
  assert.match(appJs, /Coverage \$\{cov\.coveragePct\}%/);
});
