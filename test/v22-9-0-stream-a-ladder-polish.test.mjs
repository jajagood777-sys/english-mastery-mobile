import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { APP_VERSION, battleReportMarkdown } from '../core.mjs';

test('v22.22.2 version parity and Stage 2 Precision Forge surgery feedback UI wiring', () => {
  assert.equal(APP_VERSION, '22.22.2');
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(app, /is-surgery-feedback/);
  assert.match(app, /Fix cue:/);
  assert.match(app, /Spelling · Item \$\{j\.spellingIndex\+1\} \/ \$\{tasks\.length\}/);
});

test('v22.22.2 battleReportMarkdown renders Cross-Stage Stream A Ladder section only when items exist', () => {
  const emptyMd = battleReportMarkdown({ report_id: 'r1', date: '2026-12-26', attempts: [], summary: {}, stream_a_multi_stage_summary: { total: 0, items: [] } });
  assert.equal(emptyMd.includes('## Cross-Stage Stream A Ladder'), false);

  const md = battleReportMarkdown({
    report_id: 'r2',
    date: '2026-12-26',
    attempts: [],
    summary: {},
    stream_a_multi_stage_summary: {
      total: 1,
      items: [{
        atomic_code: 'S-C042',
        knowledge_track: 'collocation',
        stages_touched: ['stage_1_drill', 'stage_2_forge'],
        status: 'needs_retry',
        recommended_next_stage: 'stage_5_listening',
      }],
    },
  });
  assert.equal(md.includes('## Cross-Stage Stream A Ladder'), true);
  assert.equal(md.includes('[S-C042] (collocation) stage_1_drill -> stage_2_forge · status: needs_retry · next: stage_5_listening'), true);
});
