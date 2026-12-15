import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMIC_MODE_META,
  createComicTheaterSessionState,
  toggleComicWordTapped,
  markComicWordHintPeeked,
  markComicWordTtsPlayed,
  buildComicAttemptPayload,
  renderComicTheaterMarkup,
} from '../p2-comic-theater.mjs';
import {
  recordsFromLearningPack,
  buildBattleReport,
  battleReportMarkdown,
} from '../core.mjs';
import { handoverEntries } from '../handover.mjs';
import {
  STAGE_CHECKPOINT_LABELS,
  collectExportableStages,
} from '../p1-stage-checkpoint-report.mjs';

function makeSamplePrompt(overrides = {}) {
  return {
    id: 'comic-day10-1',
    mode: 'missing_panel',
    title: 'The Sealed Jade Ledger',
    missionEn: 'Deduce what happened in Panel 4 and weave all 3 target words naturally.',
    planningSeconds: 45,
    imageUrl: 'blob:https://yandao.local/comic-1',
    obligatoryWords: [
      { word: 'mitigate', hintEn: 'make a bad outcome less severe' },
      { word: 'scrutinize', hintEn: 'inspect every detail carefully' },
      { word: 'leverage', hintEn: 'use an advantage strategically' },
    ],
    connectors: ['consequently', 'whereas', 'in retrospect'],
    modelNarrationEn: 'In retrospect, the elder scrutinized the ledger to mitigate the loss and leverage the rival clan.',
    modelAudioUrl: 'assets/comic-day10-1-model.mp3',
    ...overrides,
  };
}

test('COMIC_MODE_META exposes all 4 modes with Chinese labels, subtitles, and icons', () => {
  assert.equal(COMIC_MODE_META.missing_panel.label, 'Missing-Panel Deduction');
  assert.equal(COMIC_MODE_META.aperture_gambit.label, 'Aperture Gambit');
  assert.equal(COMIC_MODE_META.silent_chain.label, 'Silent Chain');
  assert.equal(COMIC_MODE_META.boss_remix.label, 'Weekly Boss Remix');
  for (const key of ['missing_panel', 'aperture_gambit', 'silent_chain', 'boss_remix']) {
    assert.ok(COMIC_MODE_META[key].subtitle.length > 0);
    assert.ok(COMIC_MODE_META[key].icon.length > 0);
  }
});

test('p2-comic-theater session state transitions, hint telemetry, and attempt payload', () => {
  const prompt = makeSamplePrompt();
  const session = createComicTheaterSessionState(prompt);
  assert.equal(session.promptId, 'comic-day10-1');
  assert.equal(session.planningLeftSec, 45);
  assert.equal(session.planningRunning, false);
  assert.equal(session.connectorSparkOpened, false);
  assert.equal(session.modelUnlocked, false);
  assert.deepEqual(session.tappedWords, []);
  assert.deepEqual(session.hintPeekedWords, []);
  assert.deepEqual(session.ttsPlayedWords, []);
  assert.ok(Number.isFinite(session.startedAt));

  const defaultSession = createComicTheaterSessionState({ id: 'p-default' });
  assert.equal(defaultSession.planningLeftSec, 60);

  toggleComicWordTapped(session, 'mitigate');
  toggleComicWordTapped(session, 'scrutinize');
  assert.deepEqual(session.tappedWords, ['mitigate', 'scrutinize']);
  // Toggle off case-insensitively
  toggleComicWordTapped(session, 'MITIGATE');
  assert.deepEqual(session.tappedWords, ['scrutinize']);
  toggleComicWordTapped(session, '   ');
  assert.deepEqual(session.tappedWords, ['scrutinize']);

  markComicWordHintPeeked(session, 'leverage');
  markComicWordHintPeeked(session, 'LEVERAGE');
  assert.deepEqual(session.hintPeekedWords, ['leverage']);

  markComicWordTtsPlayed(session, 'scrutinize');
  markComicWordTtsPlayed(session, 'scrutinize');
  assert.deepEqual(session.ttsPlayedWords, ['scrutinize']);

  session.connectorSparkOpened = true;
  session.modelUnlocked = true;

  const payload = buildComicAttemptPayload({
    prompt,
    session,
    packId: 'pack-20261215',
    journeyId: 'journey:pack-20261215:1',
    recordingIds: ['rec-comic-01', 'rec-comic-01'],
    elapsedSeconds: 52,
    durationMs: 52100,
  });

  assert.equal(payload.counts_as_mastery_k, false);
  assert.equal(payload.promptId, 'comic-day10-1');
  assert.equal(payload.packId, 'pack-20261215');
  assert.equal(payload.journeyId, 'journey:pack-20261215:1');
  assert.equal(payload.mode, 'missing_panel');
  assert.deepEqual(payload.tappedWords, ['scrutinize']);
  assert.deepEqual(payload.hintPeekedWords, ['leverage']);
  assert.deepEqual(payload.ttsPlayedWords, ['scrutinize']);
  assert.equal(payload.connectorSparkOpened, true);
  assert.deepEqual(payload.recordingIds, ['rec-comic-01']);
  assert.deepEqual(payload.recording_ids, ['rec-comic-01']);
  assert.equal(payload.elapsedSeconds, 52);
  assert.equal(payload.durationMs, 52100);
});

test('renderComicTheaterMarkup hides model narration before recording and unlocks post-recording with XSS escaping', () => {
  const prompt = makeSamplePrompt({
    title: 'Ledger <script>alert(1)</script>',
    missionEn: 'Explain panel 4 & avoid "spoilers".',
  });
  const session = createComicTheaterSessionState(prompt);
  toggleComicWordTapped(session, 'mitigate');

  const preHtml = renderComicTheaterMarkup({
    prompt,
    index: 0,
    total: 2,
    imageUrl: prompt.imageUrl,
    session,
    recordingHtml: '<div class="recording-panel">REC</div>',
    isSaved: false,
  });

  // Escaped title & mission
  assert.doesNotMatch(preHtml, /<script>/);
  assert.match(preHtml, /&lt;script&gt;/);
  assert.match(preHtml, /Missing-Panel Deduction/);
  assert.match(preHtml, /1\/2/);
  assert.match(preHtml, /data-comic-plan-toggle/);
  assert.match(preHtml, /data-comic-zoom/);
  assert.match(preHtml, /data-comic-word-tap="mitigate"/);
  assert.match(preHtml, /data-comic-word-hint="scrutinize"/);
  assert.match(preHtml, /data-comic-word-tts="leverage"/);
  assert.match(preHtml, />1\/3</);
  assert.match(preHtml, /<details class="comic-connector-spark"/);
  assert.match(preHtml, /data-comic-connector-toggle/);
  assert.match(preHtml, /consequently/);
  assert.match(preHtml, /recording-panel/);
  assert.match(preHtml, /data-comic-submit/);

  // No pre-peek hint spoiler & no pre-recording model spoiler
  assert.doesNotMatch(preHtml, /make a bad outcome less severe/);
  assert.doesNotMatch(preHtml, /data-comic-play-model/);
  assert.doesNotMatch(preHtml, /elder scrutinized the ledger/);

  // Peek a hint & unlock post-recording
  markComicWordHintPeeked(session, 'mitigate');
  session.modelUnlocked = true;
  const postHtml = renderComicTheaterMarkup({
    prompt,
    index: 0,
    total: 2,
    imageUrl: '',
    session,
    recordingHtml: '',
    isSaved: true,
  });

  // Fallback placeholder when imageUrl is empty
  assert.match(postHtml, /comic-theater-placeholder/);
  // Revealed English micro-gloss
  assert.match(postHtml, /make a bad outcome less severe/);
  // Unlocked C1 model audio button + collapsed transcript
  assert.match(postHtml, /data-comic-play-model/);
  assert.match(postHtml, /<details class="comic-theater-model-transcript">/);
  assert.match(postHtml, /elder scrutinized the ledger/);
});

test('core.mjs recordsFromLearningPack keeps backward compatibility on old packs and normalizes comic_theater', () => {
  const legacyPack = {
    schema_version: '2.0',
    pack_id: 'pack-legacy-comic',
    title: 'Legacy Pack',
    items: [
      { id: 'w1', type: 'word', target: 'resilient', definition_en: 'able to recover quickly', example_en: 'She remained resilient under pressure.' },
    ],
  };
  const legacyRes = recordsFromLearningPack(legacyPack);
  assert.deepEqual(legacyRes.comicTheater, []);
  assert.deepEqual(legacyRes.pack.comicTheater, []);

  const comicPack = {
    schema_version: '2.0',
    pack_id: 'pack-comic-v216',
    title: 'Comic Pack v21.6',
    items: [
      { id: 'w1', type: 'word', target: 'mitigate', definition_en: 'reduce severity', example_en: 'They acted quickly to mitigate risk.' },
    ],
    comic_theater: [
      {
        id: 'ct-1',
        mode: 'aperture_gambit',
        title: 'Immortal Aperture Gambit',
        mission_en: 'Explain the trade-off in panel 4.',
        image_asset: 'comics/ct-1.png',
        planning_seconds: 60,
        obligatory_words: [
          { word: 'mitigate', hint_en: 'make less severe' },
          { word: 'concede', hint_en: 'admit reluctantly' },
        ],
        connectors: ['whereas', 'consequently'],
        model_narration_en: 'Whereas the rival pushed forward, he chose to concede one point to mitigate greater losses.',
      },
    ],
  };
  const comicRes = recordsFromLearningPack(comicPack);
  assert.equal(comicRes.comicTheater.length, 1);
  assert.equal(comicRes.pack.comicTheater.length, 1);
  const item = comicRes.comicTheater[0];
  assert.equal(item.id, 'ct-1');
  assert.equal(item.mode, 'aperture_gambit');
  assert.match(item.missionEn || item.mission_en || '', /panel 4/i);
  assert.equal((item.obligatoryWords || item.obligatory_words || []).length, 2);
});

test('core.mjs buildBattleReport and battleReportMarkdown output comic_theater_evidence without inflating K', () => {
  const prompt = makeSamplePrompt();
  const session = createComicTheaterSessionState(prompt);
  toggleComicWordTapped(session, 'mitigate');
  const attempt = buildComicAttemptPayload({
    prompt,
    session,
    packId: 'pack-comic-v216',
    journeyId: 'journey-comic-1',
    recordingIds: ['rec-ct-1'],
    elapsedSeconds: 48,
    durationMs: 48000,
  });

  const report = buildBattleReport({
    session: { id: 'journey-comic-1', packId: 'pack-comic-v216', startedAt: '2026-12-15T01:00:00Z', mode: 'daily' },
    attempts: [],
    comicTheaterAttempts: [attempt],
  });

  assert.ok(report.comic_theater_evidence, 'Battle report must include comic_theater_evidence');
  assert.equal(report.comic_theater_evidence.counts_as_mastery_k, false);
  assert.equal(report.ratings_summary.K, 0, 'Comic theater attempts must never count as mastery K');
  assert.equal(report.comic_theater_evidence.attempts.length, 1);
  assert.deepEqual(report.comic_theater_evidence.attempts[0].recordingIds || report.comic_theater_evidence.attempts[0].recording_ids, ['rec-ct-1']);

  const md = battleReportMarkdown(report);
  assert.match(md, /Comic Theater|看图推理/i);
  assert.match(md, /comic-day10-1|The Sealed Jade Ledger/);
});

test('handover.mjs handoverEntries collects comic_theater_evidence recording IDs', () => {
  const report = {
    report_id: 'report:comic-1',
    session_id: 'session-comic-1',
    attempts: [],
    transfer_attempts: [],
    comic_theater_evidence: {
      counts_as_mastery_k: false,
      attempts: [
        {
          id: 'comic:ct-1:1',
          promptId: 'ct-1',
          recordingIds: ['rec-comic-alpha'],
          recording_ids: ['rec-comic-alpha'],
        },
      ],
    },
  };

  const missingPkg = handoverEntries({ report, recordings: [] });
  assert.ok(
    missingPkg.manifest.missing_recording_ids.includes('rec-comic-alpha'),
    'Missing comic theater recording ID must be flagged in manifest.missing_recording_ids'
  );

  const presentPkg = handoverEntries({
    report,
    recordings: [
      { id: 'rec-comic-alpha', mimeType: 'audio/mp4', bytes: new Uint8Array([1, 2, 3, 4]) },
    ],
  });
  assert.deepEqual(presentPkg.manifest.missing_recording_ids, []);
  assert.equal(presentPkg.manifest.actual_packaged_count, 1);
  assert.ok(presentPkg.entries.some((e) => e.name === 'recordings/rec-comic-alpha.m4a'));
});

test('p1-stage-checkpoint-report.mjs exposes STAGE_CHECKPOINT_LABELS.comicTheater and counts comicTheater activity', () => {
  assert.ok(
    typeof STAGE_CHECKPOINT_LABELS.comicTheater === 'string' && STAGE_CHECKPOINT_LABELS.comicTheater.length > 0,
    'STAGE_CHECKPOINT_LABELS.comicTheater must be defined'
  );

  const journey = {
    id: 'journey:pack-comic-v216:1',
    packId: 'pack-comic-v216',
    steps: ['vocabulary', 'comicTheater'],
    completed: [],
    sessionIds: [],
    vocabularyAttempts: [],
    comicTheaterAttempts: [
      { id: 'comic:ct-1:1', promptId: 'ct-1', recordingIds: ['rec-comic-1'], counts_as_mastery_k: false },
    ],
    stageCheckpoints: {},
  };
  const data = {
    items: [],
    attempts: [],
    readings: [],
    readingMarks: [],
    readingChecks: [],
    dailyPack: { packId: 'pack-comic-v216' },
    dailyJourney: journey,
  };

  const exportable = collectExportableStages(data, journey);
  const comicStage = exportable.find((s) => s.stage === 'comicTheater');
  assert.ok(comicStage, 'collectExportableStages must detect comicTheater activity via stageActivityCount');
  assert.equal(comicStage.itemCount, 1);
  assert.equal(comicStage.label, STAGE_CHECKPOINT_LABELS.comicTheater);
});
