import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createComicTheaterSessionState,
  toggleComicWordTapped,
  markComicWordHintPeeked,
  buildComicAttemptPayload,
} from '../p2-comic-theater.mjs';
import {
  APP_VERSION,
  buildBattleReport,
  battleReportMarkdown,
  validateBackup,
} from '../core.mjs';
import { computeStateProgressScore } from '../state-mirror.mjs';
import {
  computeActiveRms,
  computePeakAmplitude,
  computeLevelingGain,
  createAudioLeveler,
} from '../audio-leveler.mjs';

test('v22.19.1 Issue 1: buildComicAttemptPayload emits aligned hintPeeked & durationSeconds alongside legacy fields', () => {
  const prompt = {
    id: 'comic-2246-1',
    mode: 'missing_panel',
    title: 'Aperture Trial',
    missionEn: 'Explain panel 4.',
    obligatoryWords: [
      { word: 'mitigate', hintEn: 'make less severe' },
      { word: 'scrutinize', hintEn: 'examine closely' },
    ],
  };
  const session = createComicTheaterSessionState(prompt);
  toggleComicWordTapped(session, 'mitigate');
  markComicWordHintPeeked(session, 'scrutinize');

  const attempt = buildComicAttemptPayload({
    prompt,
    session,
    packId: 'pack-2246',
    journeyId: 'journey-2246',
    recordingIds: ['rec-1'],
    elapsedSeconds: 67,
    durationMs: 67200,
  });

  assert.equal(attempt.hintPeeked, true);
  assert.equal(attempt.hint_peeked, true);
  assert.equal(attempt.hintPeekedCount, 1);
  assert.equal(attempt.hint_peeked_count, 1);
  assert.deepEqual(attempt.hintPeekedWords, ['scrutinize']);
  assert.equal(attempt.durationSeconds, 67);
  assert.equal(attempt.duration_seconds, 67);
  assert.equal(attempt.elapsedSeconds, 67);
  assert.equal(attempt.counts_as_mastery_k, false);

  const report = buildBattleReport({
    session: { id: 'journey-2246', packId: 'pack-2246', startedAt: '2026-12-18T12:00:00Z', mode: 'daily' },
    attempts: [],
    comicTheaterAttempts: [attempt],
  });

  assert.equal(report.comic_theater_evidence.summary.hint_peeked_count, 1);
  assert.equal(report.comic_theater_evidence.summary.total_seconds, 67);
  assert.equal(report.comic_theater_evidence.summary.recorded_count, 1);
  assert.equal(report.comic_theater_evidence.summary.tapped_word_count, 1);

  const md = battleReportMarkdown(report);
  assert.match(md, /Hint peeked: 1/);
  assert.match(md, /Total duration: 67s/);
  assert.match(md, /duration: 67s/);
  assert.match(md, /hint_peeked: true/);
});

test('v22.19.1 Issue 1: buildBattleReport & markdown recover legacy comic attempts with only hintPeekedWords/elapsedSeconds/durationMs', () => {
  const legacyAttemptA = {
    id: 'comic:legacy-a:1',
    promptId: 'legacy-a',
    mode: 'aperture_gambit',
    tappedWords: ['mitigate'],
    hintPeekedWords: ['mitigate', 'leverage'],
    elapsedSeconds: 45,
    recordingIds: ['rec-a'],
    counts_as_mastery_k: false,
  };
  const legacyAttemptB = {
    id: 'comic:legacy-b:2',
    promptId: 'legacy-b',
    mode: 'silent_chain',
    tapped_words: ['concede'],
    hint_peeked_words: [],
    duration_ms: 33400,
    recording_ids: [],
    counts_as_mastery_k: false,
  };

  const report = buildBattleReport({
    session: { id: 'journey-legacy', packId: 'pack-legacy', startedAt: '2026-12-18T12:00:00Z', mode: 'daily' },
    attempts: [],
    comicTheaterAttempts: [legacyAttemptA, legacyAttemptB],
  });

  assert.equal(report.comic_theater_evidence.summary.total_prompts, 2);
  assert.equal(report.comic_theater_evidence.summary.hint_peeked_count, 1);
  assert.equal(report.comic_theater_evidence.summary.total_seconds, 78);

  const md = battleReportMarkdown(report);
  assert.match(md, /Hint peeked: 1 · Total duration: 78s/);
  assert.match(md, /\[legacy-a\].*duration: 45s.*hint_peeked: true/);
  assert.match(md, /\[legacy-b\].*duration: 33s.*hint_peeked: false/);
});

test('v22.19.1 Issue 1: validateBackup preserves comicTheaterActiveByDay/RecordingIds and state-mirror scores comicTheaterAttempts', () => {
  const backup = {
    version: 1,
    items: [],
    attempts: [],
    sessions: [],
    dailyJourney: {
      id: 'journey:p1:1',
      packId: 'p1',
      steps: ['vocabulary', 'comicTheater'],
      index: 1,
      comicTheaterIndex: 1,
      comicTheaterMs: 67000,
      comicTheaterActiveByDay: { '2026-12-18': 67000 },
      comicTheaterRecordingIds: { 'comic-1': ['rec-1'] },
      comicTheaterAttempts: [{ id: 'comic:1', promptId: 'comic-1', durationSeconds: 67, hintPeeked: true }],
    },
  };
  const restored = validateBackup(backup);
  assert.deepEqual(restored.dailyJourney.comicTheaterActiveByDay, { '2026-12-18': 67000 });
  assert.deepEqual(restored.dailyJourney.comicTheaterRecordingIds, { 'comic-1': ['rec-1'] });
  assert.equal(restored.dailyJourney.comicTheaterAttempts.length, 1);

  const scoreWithout = computeStateProgressScore({ dailyJourney: { id: 'j1', packId: 'p1', index: 0, comicTheaterAttempts: [] } });
  const scoreWith = computeStateProgressScore({ dailyJourney: { id: 'j1', packId: 'p1', index: 0, comicTheaterIndex: 1, comicTheaterAttempts: [{ id: 'c1' }] } });
  assert.ok(scoreWith > scoreWithout, 'state-mirror progress score must increase when comicTheaterAttempts are saved');
});

test('v22.19.1 Issue 2: relative-gated active RMS aligns short word and paused sentence & protects peak headroom', () => {
  // Short word clip: 2400 samples (~100ms) at amplitude 0.22 surrounded by silence
  const wordClip = new Float32Array(6000);
  for (let i = 1500; i < 3900; i++) wordClip[i] = 0.22;

  // Longer sentence clip: 3 spoken words at amplitude 0.22 separated by quiet breathy pauses (0.025, above 0.015 floor)
  const sentenceClip = new Float32Array(24000);
  for (let i = 1000; i < 23000; i++) sentenceClip[i] = 0.025; // breath/room tone above silenceThreshold
  for (let i = 2000; i < 5000; i++) sentenceClip[i] = 0.22;
  for (let i = 9000; i < 12000; i++) sentenceClip[i] = 0.22;
  for (let i = 16000; i < 19000; i++) sentenceClip[i] = 0.22;

  const wordRms = computeActiveRms(wordClip);
  const sentenceRms = computeActiveRms(sentenceClip);
  assert.ok(Math.abs(wordRms - sentenceRms) < 0.02, `Expected aligned active RMS (word=${wordRms}, sentence=${sentenceRms})`);

  // Peak headroom protection: quiet clip (RMS 0.06) with a sharp 0.65 plosive peak must not clip > 0.92
  const peakClip = new Float32Array(2000);
  for (let i = 0; i < 2000; i++) peakClip[i] = 0.06;
  peakClip[500] = 0.65;
  const peak = computePeakAmplitude(peakClip);
  assert.ok(Math.abs(peak - 0.65) < 1e-5);
  const safeGain = computeLevelingGain(0.06, { peak });
  assert.ok(peak * safeGain <= 0.925, `Expected peak-safe gain <= 0.92/0.65, got gain=${safeGain} (peak*gain=${peak * safeGain})`);
});

test('v22.19.1 Issue 2: createAudioLeveler uses instant setValueAtTime, -6dB limiter, and never hijacks suspended iOS AudioContext', async () => {
  const prevWin = globalThis.window;
  const events = [];
  let ctxState = 'running';

  class FakeAudioContext {
    constructor() {
      this.state = ctxState;
      this.currentTime = 1.25;
      this.destination = { id: 'dest' };
    }
    async resume() {
      if (ctxState === 'running') this.state = 'running';
    }
    createGain() {
      return {
        gain: {
          value: 1.0,
          cancelScheduledValues: (t) => events.push(['cancel', t]),
          setValueAtTime: (v, t) => events.push(['set', v, t]),
          setTargetAtTime: () => events.push(['target_should_not_be_used']),
        },
        connect: () => {},
      };
    }
    createDynamicsCompressor() {
      const comp = {
        threshold: { value: 0 },
        knee: { value: 0 },
        ratio: { value: 0 },
        attack: { value: 0 },
        release: { value: 0 },
        connect: () => {},
      };
      events.push(['compressor', comp]);
      return comp;
    }
    createMediaElementSource(el) {
      events.push(['mediaSource', el]);
      return { connect: () => {} };
    }
    async decodeAudioData() {
      const data = new Float32Array(2048).fill(0.07);
      return { numberOfChannels: 1, length: data.length, getChannelData: () => data };
    }
  }

  try {
    // 1. Suspended context that refuses to resume (iOS Safari without gesture) must NOT attach createMediaElementSource
    ctxState = 'suspended';
    globalThis.window = { AudioContext: FakeAudioContext };
    const suspendedLeveler = createAudioLeveler();
    const resSuspended = await suspendedLeveler.levelForBlob({ id: 'el-1' }, { size: 512, type: 'audio/mpeg', arrayBuffer: async () => new ArrayBuffer(128) }, 'k-susp');
    assert.equal(resSuspended.applied, false);
    assert.equal(events.some((e) => e[0] === 'mediaSource'), false, 'must not hijack audioEl when AudioContext remains suspended');

    // 2. Running context applies instant cancelScheduledValues + setValueAtTime and uses -6dB limiter threshold
    events.length = 0;
    ctxState = 'running';
    const runningLeveler = createAudioLeveler();
    assert.equal(runningLeveler.unlock(), true);
    const resRunning = await runningLeveler.levelForBlob({ id: 'el-2' }, { size: 512, type: 'audio/mpeg', arrayBuffer: async () => new ArrayBuffer(128) }, 'k-run');
    assert.equal(resRunning.applied, true);
    assert.ok(resRunning.gain > 1.8, `Expected boost for quiet clip, got ${resRunning.gain}`);
    assert.ok(events.some((e) => e[0] === 'cancel'), 'must cancel previous scheduled gain');
    assert.ok(events.some((e) => e[0] === 'set'), 'must apply instant setValueAtTime gain');
    assert.equal(events.some((e) => e[0] === 'target_should_not_be_used'), false);
    const compEvt = events.find((e) => e[0] === 'compressor');
    assert.equal(compEvt[1].threshold.value, -6);
    assert.equal(APP_VERSION, '22.19.1');
  } finally {
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
  }
});
