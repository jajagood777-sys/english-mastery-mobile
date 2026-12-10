import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('v20.8.42 sw.js bypasses GitHub Pages max-age=600 HTTP cache on install and HTML/JS/CSS fetches', () => {
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.match(sw, /english-cultivation-static-v20\.8\.42/);
  assert.match(sw, /fetch\(event\.request,\{cache:'no-cache'\}\)/);
});

test('v20.8.42 app.js checks for SW updates on foreground visibilitychange and styles.css styles .pwa-update-banner', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(app, /if\(!document\.hidden\)\{initSpeechVoices\(\);refreshSpeechVoiceUi\(\);if\(typeof navigator!=='undefined'&&'serviceWorker'in navigator\)\{navigator\.serviceWorker\.getRegistration\?\.\(\)\.then\(r=>r\?\.update\?\.\(\)\)/);
  assert.match(css, /\.pwa-update-banner\s*\{/);
});
