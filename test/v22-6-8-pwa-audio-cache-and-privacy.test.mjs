import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanReleaseDirectory, scanTextForPrivacyLeaks } from '../scripts/release-privacy-scan.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('v22.48.0 Wave 3 Track 1: sw.js separates persistent AUDIO_CACHE from static shell cache with bounded LRU & 206 guard', () => {
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.match(sw, /const CACHE='english-cultivation-static-v22\.48\.0';/);
  assert.match(sw, /const AUDIO_CACHE='english-cultivation-audio-v1';/);
  assert.match(sw, /AUDIO_CACHE_MAX_ENTRIES=160/);
  assert.match(sw, /k!==AUDIO_CACHE/, 'activate must never delete persistent AUDIO_CACHE');
  assert.match(sw, /status: 416/, 'Range handler must return 416 on out-of-bounds byte ranges');
  const skipMatches = sw.match(/SKIP_WAITING/g) || [];
  assert.equal(skipMatches.length, 1, 'sw.js should have exactly one SKIP_WAITING listener (no duplicate)');
});

test('v22.48.0 Wave 3 Track 10: G_RELEASE_PRIVACY_SCAN passes cleanly on live repo and catches sabotage leaks', () => {
  const live = scanReleaseDirectory(ROOT);
  assert.equal(live.passed, true, `Unexpected release privacy findings: ${JSON.stringify(live.findings)}`);
  assert.ok(live.filesScanned >= 40, 'must scan shipped application files');

  const keyLeak = scanTextForPrivacyLeaks('const k = "AIzaSyD1234567890abcdefghijklmnopqrstuvwx";', 'fake.js');
  assert.ok(keyLeak.some(f => f.rule === 'G_PRIV_GEMINI_KEY'));

  const pathLeak = scanTextForPrivacyLeaks('const p = "/working_dir/c_29a327cc1d5de51e/secret.json";', 'fake.js');
  assert.ok(pathLeak.some(f => f.rule === 'G_PRIV_SANDBOX_PATH'));

  const kidsLeak = scanTextForPrivacyLeaks('const tag = "CELE_G7_KIDS_flashcard";', 'fake.js');
  assert.ok(kidsLeak.some(f => f.rule === 'G_PRIV_KIDS_ISOLATION'));
});
