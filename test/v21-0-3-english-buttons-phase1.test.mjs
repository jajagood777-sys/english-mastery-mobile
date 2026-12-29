import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('v22.19.1 Phase 1 gradual English immersion: core nav & simple action buttons in English', () => {
  const index = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(pkg.version, '22.19.1');
  assert.match(sw, /english-cultivation-static-v22\.19\.1/);

  for (const navLabel of ['Home', 'Reading', 'Progress', 'Me', 'Help']) {
    assert.match(index, new RegExp(`>${navLabel}<`), `index.html should render English nav/footer label ${navLabel}`);
  }

  for (const btnLabel of [
    'Close ✕', 'Close', 'Cancel', 'Back Home', '🔊 Play', '🔊 Slow',
    '🔊 Normal', '🔊 Replay', 'Stop Audio', 'Check Answer', 'Submit', 'Skip', 'Show Script'
  ]) {
    assert.ok(
      app.includes(`btn("${btnLabel}"`) || app.includes(`btn('${btnLabel}'`),
      `app.js should include Phase 1 English button "${btnLabel}"`
    );
  }

  // Complex Chinese guidance & tooltips remain in Chinese for gradual immersion
  assert.match(app, /Enter an answer or explicitly tap Skip\./);
});
