import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const appSrc = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const swSrc = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v20.8.29 Bug 1: render() auto-exits zenFocusMode when leaving study stages so bottom nav is never trapped hidden', () => {
  assert.match(appSrc, /if\(zenFocusMode&&!\['vocabulary','spelling','reading','practice','speech','complexLab','transfer'\]\.includes\(page\)\)\{zenFocusMode=false;/);
});

test('v20.8.29 Bug 2: Reading Vocabulary batch Stream A button checks already-queued items idempotently', () => {
  assert.match(appSrc, /const already = existingQ\.some\(/);
  assert.match(appSrc, /if \(!already\) \{/);
});

test('v20.8.29 Bug 3: Pocket Radio 0.85x slow drill toggle updates live radioAudioEl.playbackRate', () => {
  assert.match(appSrc, /if \(radioAudioEl\) radioAudioEl\.playbackRate = next;/);
  assert.match(swSrc, /english-cultivation-static-v20\.8\.29/);
});
