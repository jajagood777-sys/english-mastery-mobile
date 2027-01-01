import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const coreMjs = fs.readFileSync(path.join(root, 'core.mjs'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const swJs = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');

test('v22.52.0 version markers aligned across package.json, core.mjs, app.js, and sw.js', () => {
  assert.equal(pkg.version, '22.52.0');
  assert.match(coreMjs, /22\.52\.0/);
  assert.match(appJs, /22\.52\.0/);
  assert.match(swJs, /22\.52\.0/);
});

test('v22.52.0 stopLocalAudio and stopCompanionAudio clear src and cancel sequential token', () => {
  assert.match(appJs, /let activeLocalSeqToken=0;\s*let activeLocalAudioStop=null;/);
  assert.match(
    appJs,
    /function stopLocalAudio\(\)\{activeLocalSeqToken\+\+;[\s\S]*?activeLocalAudio\.src='';[\s\S]*?if\(stopCb\)\{try\{stopCb\(\);\}catch\{\}\}\}/
  );
  assert.match(
    appJs,
    /function stopCompanionAudio\(\)\s*\{[\s\S]*?companionAudioEl\.onended = null;[\s\S]*?companionAudioEl\.src = '';/
  );
});

test('v22.52.0 playSequentialLocalRecordings tracks ObjectURL and aborts cleanly on interruption', () => {
  assert.match(
    appJs,
    /async function playSequentialLocalRecordings\(ids=\[\],gapMs=500\)\{stopSpeech\(\);stopActiveAudio\(\);stopLocalAudio\(\);const seqToken=activeLocalSeqToken;[\s\S]*?if\(seqToken!==activeLocalSeqToken\)return;[\s\S]*?activeLocalAudioUrl=url;activeLocalAudioStop=finish;/
  );
});

test('v22.52.0 copyReport opens showHandoffCopyFallback when clipboard APIs are blocked', () => {
  assert.match(
    appJs,
    /async function copyReport\(report\)\{[\s\S]*?if\(!navigator\.clipboard\?\.writeText\)throw Error\('Clipboard unsupported'\);[\s\S]*?markReportExported\(x\);showHandoffCopyFallback\(text\);/
  );
});

test('v22.52.0 registers offline and online connectivity status toast listeners', () => {
  assert.match(
    appJs,
    /window\.addEventListener\('offline',\s*\(\)\s*=>\s*\{\s*if \(typeof notify === 'function'\) notify\("Offline mode active — local study, cached audio & backups stay available\."\);\s*\}\);/
  );
  assert.match(
    appJs,
    /window\.addEventListener\('online',\s*\(\)\s*=>\s*\{\s*if \(typeof notify === 'function'\) notify\("Back online — cloud voice & sync ready\."\);\s*\}\);/
  );
});
