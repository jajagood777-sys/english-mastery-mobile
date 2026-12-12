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

test('v20.8.54 icon buttons resolve explicit WAI-ARIA accessible labels and toggle aria-pressed states', () => {
  assert.equal(APP_VERSION, '20.8.54');
  assert.equal(resolveIconButtonAriaLabel('↑'), '上移一项');
  assert.equal(resolveIconButtonAriaLabel('↓'), '下移一项');
  assert.equal(resolveIconButtonAriaLabel('🔄'), '刷新或重新生成');
  assert.equal(resolveIconButtonAriaLabel('◀'), '上一句');
  assert.equal(resolveIconButtonAriaLabel('▶'), '播放或下一句');
  assert.equal(resolveTogglePressedState('✈️ 仅离线:开'), 'true');
  assert.equal(resolveTogglePressedState('✈️ 仅离线:关'), 'false');
  assert.equal(resolveTogglePressedState('📖 纯净纸书：开'), 'true');

  const attrs = {};
  const fakeBtn = {
    getAttribute: k => attrs[k] || null,
    setAttribute: (k, v) => { attrs[k] = v; },
  };
  enhanceButtonA11y(fakeBtn, '🔄');
  assert.equal(attrs['aria-label'], '刷新或重新生成');
});

test('v20.8.54 wrapAsyncClickGuard prevents duplicate concurrent async taps while keeping sync clicks instant', async () => {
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

test('v20.8.54 app.js wires enhanceButtonA11y in global btn() factory and declutters Reading display modes', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes("from './p1-button-design-system.mjs'"));
  assert.ok(appSrc.includes('enhanceButtonA11y(b,label)'));
  assert.ok(appSrc.includes('Aa 排版与阅读模式'));
});
