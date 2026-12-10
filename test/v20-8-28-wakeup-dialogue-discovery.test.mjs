import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  isDormantWakeupTask,
  buildWakeupDialogueTurns,
} from '../p1-wakeup-dialogue-stage.mjs';
import { APP_VERSION, migrateBackupPayload } from '../core.mjs';

test('v20.8.43 detects dormant T2 wakeup tasks and builds 2 male/female dialogue exchanges', () => {
  assert.equal(APP_VERSION, '20.8.43');
  assert.equal(isDormantWakeupTask({ priorityTier: 'T2_HISTORICAL_WAKEUP', target: 'scarce' }), true);
  assert.equal(isDormantWakeupTask({ batchGroup: '18词历史唤醒', target: 'leverage' }), true);
  assert.equal(isDormantWakeupTask({ priorityTier: 'T0_LEECH_RESCUE', batchGroup: '错题与形近词特训', target: 'intensity' }), false);

  const turns = buildWakeupDialogueTurns({
    target: 'leverage',
    archivedExample: 'Small teams can leverage open-source tools to ship faster.',
  });
  assert.equal(turns.length, 2);
  assert.equal(turns[0].lines.length, 2);
  assert.equal(turns[0].lines[0].gender, 'male');
  assert.equal(turns[0].lines[1].gender, 'female');
  assert.ok(turns[0].lines[0].text.includes('leverage'));

  const customTurns = buildWakeupDialogueTurns({
    target: 'compiled',
    wakeup_dialogues: [
      { title: 'Scene 1', lines: [{ speaker: '👨 Man', gender: 'male', text: 'Did you compile the notes?' }, { speaker: '👩 Woman', gender: 'female', text: 'Yes, I compiled them last night.' }] },
    ],
  });
  assert.equal(customTurns.length, 1);
  assert.equal(customTurns[0].title, 'Scene 1');
});

test('v20.8.43 app.js wires wakeupDiscoveredIds and two-stage dialogue discovery before quiz', () => {
  const appSrc = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.ok(appSrc.includes("from './p1-wakeup-dialogue-stage.mjs'"));
  assert.ok(appSrc.includes('isDormantWakeupTask'));
  assert.ok(appSrc.includes('createWakeupDialogueDiscoveryCard'));
  assert.ok(appSrc.includes('wakeupDiscoveredIds'));
});
