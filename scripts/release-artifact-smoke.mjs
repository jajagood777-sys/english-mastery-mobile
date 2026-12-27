#!/usr/bin/env node
// Wave 3 Track 10: Automated Release Artifact Smoke Gate (CSP + Audio SW 206 + Backup Round-Trip)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');

export async function runReleaseArtifactSmoke(rootDir = repoRoot) {
  const failures = [];
  const checks = {};

  // 1. CSP & Security Headers check (allow 'wasm-unsafe-eval', forbid bare 'unsafe-eval')
  const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const hasCsp = /http-equiv=["']Content-Security-Policy["']/i.test(html);
  const hasDefaultSelf = /default-src\s+'self'/i.test(html);
  const hasObjectNone = /object-src\s+'none'/i.test(html);
  const hasNoReferrer = /name=["']referrer["'][^>]*content=["']no-referrer["']/i.test(html);
  const hasBareUnsafeEval = /'unsafe-eval'/i.test(html);
  checks.csp = hasCsp && hasDefaultSelf && hasObjectNone && hasNoReferrer && !hasBareUnsafeEval;
  if (!checks.csp) {
    failures.push('CSP/security header check failed in index.html');
  }

  // 2. Audio SW 206, Cache Separation & Version Parity check
  const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
  const sw = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');
  const coreMod = await import(pathToFileURL(path.join(rootDir, 'core.mjs')).href);
  const swHasAudioCache = sw.includes('english-cultivation-audio-v1');
  const swHas206 = sw.includes('status: 206') && sw.includes('Content-Range');
  const swHasVersion = sw.includes(`english-cultivation-static-v${pkg.version}`);
  const coreMatchesPkg = coreMod.APP_VERSION === pkg.version;
  const swPrecachesPerf = sw.includes('./p1-perf-bounded-cache.mjs');
  checks.audioSw = swHasAudioCache && swHas206 && swHasVersion && coreMatchesPkg && swPrecachesPerf;
  if (!checks.audioSw) {
    failures.push(`Audio/SW parity check failed (audioCache=${swHasAudioCache}, 206=${swHas206}, swVer=${swHasVersion}, coreVer=${coreMatchesPkg}, perfCached=${swPrecachesPerf})`);
  }

  // 3. Backup Integrity Envelope & Lossless Round-Trip check
  const sampleState = {
    version: 3,
    items: [
      { id: 'smoke-w1', kind: 'word', target: 'overt', expression: 'overt', meaning: 'open and visible', rating: 'K', intervalDays: 6, dueDate: '2026-12-30' }
    ],
    attempts: [],
    sessions: [],
    fsrsState: {
      overt: { s: 14.0, d: 5.0, reps: 2, lapses: 0, lastReviewBjt: '2026-12-27' }
    },
    streamAQueue: [
      { id: 'smoke-sa-1', code: 'V050', target: 'overt', addedAt: '2026-12-27T12:00:00+08:00' }
    ]
  };
  const backupPayload = {
    ...sampleState,
    backupIntegrity: coreMod.buildBackupIntegrityEnvelope(sampleState, '2026-12-27T04:00:00.000Z')
  };
  const verifiedGood = coreMod.verifyBackupIntegrityEnvelope(backupPayload);
  const tampered = structuredClone(backupPayload);
  tampered.items.push({ id: 'tampered-item', kind: 'word', target: 'fake' });
  const verifiedBad = coreMod.verifyBackupIntegrityEnvelope(tampered);
  const validatedState = coreMod.validateBackup(backupPayload);
  const merged = coreMod.mergeBackupState({}, validatedState);
  const roundTripOk = Boolean(
    verifiedGood?.ok &&
    verifiedGood?.status === 'verified' &&
    !verifiedBad?.ok &&
    verifiedBad?.status === 'mismatch' &&
    validatedState &&
    merged?.items?.length === 1 &&
    merged?.fsrsState?.overt?.s === 14.0 &&
    Array.isArray(merged?.streamAQueue) &&
    merged.streamAQueue.length === 1 &&
    merged.streamAQueue[0].id === 'smoke-sa-1'
  );
  checks.backupRoundTrip = roundTripOk;
  if (!checks.backupRoundTrip) {
    failures.push('Backup integrity envelope or round-trip check failed');
  }

  return {
    passed: failures.length === 0,
    version: pkg.version,
    checks,
    failures
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await runReleaseArtifactSmoke();
  console.log(JSON.stringify(result, null, 2));
  process.exit(result.passed ? 0 : 1);
}
