import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_VERSION } from '../core.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const CJK_IDEOGRAPH_RE = /[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/;
const CJK_REGEX_LITERAL_RE = /\/(?:\\.|[^/\\\r\n])*[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff](?:\\.|[^/\\\r\n])*\/[gimsuyd]*/g;

test('v22.38.0 version alignment across APP_VERSION, package.json, and sw.js cache', () => {
  assert.equal(APP_VERSION, '22.38.0');
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  assert.equal(pkg.version, '22.38.0');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.match(sw, /english-cultivation-static-v22\.38\.0/);
});

test('v22.38.0 index.html declares <html lang="en"> and index.html + manifest.webmanifest contain zero CJK characters', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const manifest = fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8');

  assert.match(indexHtml, /<html\b[^>]*\blang="en"/i);
  assert.equal(CJK_IDEOGRAPH_RE.test(indexHtml), false, 'index.html must contain zero CJK characters');
  assert.equal(CJK_IDEOGRAPH_RE.test(manifest), false, 'manifest.webmanifest must contain zero CJK characters');
});

test('v22.38.0 core runtime modules contain zero user-visible CJK strings (allowing only intentional CJK regex literals)', () => {
  const runtimeFiles = [
    'app.js',
    'p2-comic-theater.mjs',
    'ux-100.mjs',
    'p2-flagship-v21.mjs',
    'radio.mjs',
    'core.mjs',
    'handover.mjs',
  ];

  for (const relPath of runtimeFiles) {
    const src = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
    const stripped = src.replace(CJK_REGEX_LITERAL_RE, '/* cjk-regex-ok */');
    const offenders = [];
    stripped.split('\n').forEach((line, idx) => {
      if (CJK_IDEOGRAPH_RE.test(line)) {
        offenders.push(`${relPath}:${idx + 1}: ${line.trim().slice(0, 120)}`);
      }
    });
    assert.deepEqual(
      offenders,
      [],
      `Expected zero user-visible CJK strings in ${relPath}, found:\n${offenders.join('\n')}`
    );
  }
});
