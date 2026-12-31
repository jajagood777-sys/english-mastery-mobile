import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  resolveIconButtonAriaLabel,
  resolveTogglePressedState,
  enhanceButtonA11y,
  wrapAsyncClickGuard,
} from '../p1-button-design-system.mjs';
import { APP_VERSION } from '../core.mjs';

test('v22.42.0 icon buttons resolve explicit WAI-ARIA accessible labels and toggle aria-pressed states', () => {
  assert.equal(APP_VERSION, '22.42.0');
  assert.equal(resolveIconButtonAriaLabel('↑'), 'Move up');
  assert.equal(resolveIconButtonAriaLabel('↓'), 'Move down');
  assert.equal(resolveIconButtonAriaLabel('🔄'), 'Refresh or regenerate');
  assert.equal(resolveIconButtonAriaLabel('◀'), 'Previous sentence');
  assert.equal(resolveIconButtonAriaLabel('▶'), 'Play or next sentence');
  assert.equal(resolveTogglePressedState('✈️ Offline Only: On'), 'true');
  assert.equal(resolveTogglePressedState('✈️ Offline Only: Off'), 'false');
  assert.equal(resolveTogglePressedState('📖 Pure Book: On'), 'true');

  const attrs = {};
  const fakeBtn = {
    getAttribute: k => attrs[k] || null,
    setAttribute: (k, v) => { attrs[k] = v; },
  };
  enhanceButtonA11y(fakeBtn, '🔄');
  assert.equal(attrs['aria-label'], 'Refresh or regenerate');
});

test('v22.42.0 wrapAsyncClickGuard prevents duplicate concurrent async taps while keeping sync clicks instant', async () => {
  let syncCalls = 0;
  const syncFn = wrapAsyncClickGuard(() => { syncCalls++; });
  syncFn();
  syncFn();
  assert.equal(syncCalls, 2);

  let asyncCalls = 0;
  let release;
  const asyncFn = wrapAsyncClickGuard(() => {
    asyncCalls++;
    return new Promise(r => { release = r; });
  });
  const p1 = asyncFn();
  asyncFn(); // ignored while in-flight
  assert.equal(asyncCalls, 1);
  release();
  await p1;
  const p2 = asyncFn();
  assert.equal(asyncCalls, 2);
  release();
  await p2;
});

test('v22.42.0 app.js wires enhanceButtonA11y in global btn() factory and declutters Reading display modes', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes("from './p1-button-design-system.mjs'"));
  assert.ok(appSrc.includes('enhanceButtonA11y(b,label)'));
  assert.ok(appSrc.includes('Aa Typography & Reading Mode'));
});
