import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('v22.42.0 E2E contract: .report-primary-actions has strictly 2 buttons and Audio Recap sits in .report-recap-actions', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const primaryMatch = app.match(/const primary=lines\(([\s\S]*?)\);\s*primary\.classList\.add\('report-primary-actions'\);/);
  assert.ok(primaryMatch, 'Expected .report-primary-actions block in app.js');
  const btnMatches = primaryMatch[1].match(/\bbtn\(/g) || [];
  assert.equal(btnMatches.length, 2, 'scripts/test-v1-four-in-one.mjs requires strictly 2 buttons inside .report-primary-actions');
  assert.match(app, /report-recap-actions/);
  assert.match(app, /🎧 Audio Recap/);
});

test('v22.42.0 E2E contract: .report-export-options keeps strictly 7 fallback export buttons', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const exportMatch = app.match(/more\.className='report-details report-export-options';([\s\S]*?)handoff\.append\(more\);/);
  assert.ok(exportMatch, 'Expected .report-export-options block in app.js');
  const btnMatches = exportMatch[1].match(/\bbtn\(/g) || [];
  assert.equal(btnMatches.length, 7, 'scripts/test-v1-four-in-one.mjs requires strictly 7 buttons inside .report-export-options');
});
