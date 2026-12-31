import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('v22.48.0 Phase 2 gradual English immersion: stage labels, section headings & study-flow controls in English', () => {
  const app = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  const sw = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(pkg.version, '22.48.0');
  assert.match(sw, /english-cultivation-static-v22\.48\.0/);

  assert.match(app, /vocabulary:'Smart Vocab',words:'Words',spelling:'Spelling Forge',sentences:'Listen & Sentences',reading:'Reading',listening:'Listening',speech:'Speech',complexLab:'Complex Sentences',comicTheater:'Comic Theater',transfer:'Transfer Output'/);

  for (const heading of [
    'Choose Study Mode', 'Recent Progress', 'Transfer Output Studio',
    'Session Paused', 'Session Complete', 'Study Reports', 'Reading Check',
    'English Retelling', 'Mastery Evidence', 'Listening Blind Spots', 'Rate Your Recall'
  ]) {
    assert.ok(app.includes(heading), `app.js should include Phase 2 English heading "${heading}"`);
  }

  for (const label of [
    "Start Today's Session", 'Back to Overview', 'Resume Session', 'Open Library',
    'Show Meaning', 'Hide Meaning', 'Start Recording', 'Start Quiz', 'Finish & View Report',
    '👂 Unclear', '🎯 Current Line', '🔍 AI Lookup'
  ]) {
    assert.ok(app.includes(label), `app.js should include Phase 2 English control "${label}"`);
  }

  // Phase 3 settings & diagnostics remain in Chinese for gradual comfort
  assert.match(app, /Study Settings/);
  assert.match(app, /Local Data Safety Check/);
});
