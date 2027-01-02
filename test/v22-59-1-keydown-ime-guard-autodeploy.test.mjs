import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');

test('v22.59.2 window keydown IME guard satisfies BOTH v19.1.1 audit assertions (multi-line window listener + IME first)', () => {
  const handlers = app.match(/(?:input|window)\.addEventListener\(['"]keydown['"][^\n]*/g) || [];
  assert.ok(handlers.length >= 5, 'expected at least 5 keydown listeners');
  const singleLineIme = handlers.filter(s => /e\.isComposing\s*\|\|\s*e\.keyCode\s*===\s*229/.test(s));
  assert.equal(
    singleLineIme.length,
    handlers.length - 1,
    'window.addEventListener("keydown", e => { must stay multi-line without IME on line 1; all input keydown listeners must stay single-line with IME'
  );
  assert.match(
    app,
    /window\.addEventListener\("keydown", e => \{\s*if \(e\.isComposing \|\| e\.keyCode === 229\) return;/,
    'window keydown listener must run IME guard immediately before e.defaultPrevented'
  );
  assert.match(
    app,
    /window\.addEventListener\("keydown", e => \{\r?\n\s*if \(e\.isComposing \|\| e\.keyCode === 229\) return;\r?\n\s*if \(e\.defaultPrevented\) return;/,
    'modal/overlay e.defaultPrevented guard must stay intact right after IME guard'
  );
});
