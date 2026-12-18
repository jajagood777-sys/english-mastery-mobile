// v20.8.42 — Per-Stage Checkpoint Battle Report
// Lets the learner export a non-destructive, idempotent Battle Report & Handover ZIP
// right after finishing (or progressing in) any single stage, while preserving the
// full end-of-day journey Battle Report intact.

export const STAGE_CHECKPOINT_LABELS = {
  vocabulary: 'Tap Vocab',
  words: 'Word Drill',
  spelling: 'Spelling Forge',
  sentences: 'Sentence Craft',
  reading: 'Reading',
  listening: 'Listening',
  speech: 'Speech Shadowing',
  complexLab: 'Complex Sentence Lab',
  comicTheater: 'Comic Theater',
  transfer: 'Transfer Output',
};

function safeArray(v) {
  return Array.isArray(v) ? v : [];
}

export function stageActivityCount(stage, data, journey, activeSession = null) {
  const j = journey || {};
  const d = data || {};
  const liveSession = activeSession || d.activeSession || null;
  const packId = j.packId || d.dailyPack?.packId || null;
  if (stage === 'vocabulary') {
    return safeArray(j.vocabularyAttempts).length;
  }
  if (stage === 'spelling') {
    return safeArray(j.spellingAttempts).length;
  }
  if (stage === 'reading') {
    const done = safeArray(j.readingDoneIds).length;
    const marks = safeArray(d.readingMarks).filter(m => !packId || !m.packId || m.packId === packId).length;
    const checks = safeArray(d.readingChecks).length;
    const retellings = safeArray(d.readingRetellingAttempts).filter(r => !packId || !r?.packId || r.packId === packId).length;
    const recalls = safeArray(j.readingRecallAttempts).length;
    const activeReading = Number(j.readingMs || 0) > 0 ? 1 : 0;
    return done > 0 ? done : (marks + checks + retellings + recalls + activeReading);
  }
  if (stage === 'speech') {
    return Math.max(safeArray(j.speechDoneIds).length, safeArray(j.speechAttempts).length);
  }
  if (stage === 'complexLab') {
    return Math.max(0, Number(d.complexLabProgress?.todayCount || 0));
  }
  if (stage === 'comicTheater') {
    return safeArray(j.comicTheaterAttempts).length;
  }
  if (stage === 'transfer') {
    return safeArray(j.transferAttempts).length;
  }
  if (stage === 'words' || stage === 'sentences' || stage === 'listening') {
    const sessIds = new Set(safeArray(j.sessionIds));
    if (liveSession && liveSession.id && liveSession.journeyId === j.id) {
      sessIds.add(liveSession.id);
    }
    const atts = safeArray(d.attempts).filter(a => sessIds.has(a.sessionId));
    if (stage === 'words') return atts.filter(a => a.kind === 'word').length;
    if (stage === 'listening') return atts.filter(a => a.promptType === 'listening').length;
    return atts.filter(a => a.kind === 'sentence' && a.promptType !== 'listening').length;
  }
  return 0;
}

export function collectExportableStages(data, journey, activeSession = null) {
  if (!journey || !Array.isArray(journey.steps) || !journey.steps.length) return [];
  const completedMap = new Map();
  for (const row of safeArray(journey.completed)) {
    if (row && typeof row.stage === 'string') {
      completedMap.set(row.stage, row);
    }
  }
  const checkpoints = (journey.stageCheckpoints && typeof journey.stageCheckpoints === 'object')
    ? journey.stageCheckpoints
    : {};

  const out = [];
  for (const stage of journey.steps) {
    const comp = completedMap.get(stage) || null;
    const activity = stageActivityCount(stage, data, journey, activeSession || data?.activeSession || null);
    const cp = checkpoints[stage] || null;
    const isCompleted = Boolean(comp && comp.status === 'completed');
    const isPartial = Boolean(comp && comp.status === 'partial');
    if (!isCompleted && !isPartial && activity <= 0 && !cp) continue;
    out.push({
      stage,
      label: STAGE_CHECKPOINT_LABELS[stage] || stage,
      status: isCompleted ? 'completed' : (isPartial ? 'partial' : 'in_progress'),
      itemCount: comp && Number.isFinite(Number(comp.count)) ? Number(comp.count) : activity,
      exported: Boolean(cp),
      exportedAt: cp?.exportedAt || null,
      seq: cp?.seq || null,
    });
  }
  return out;
}

export function nextCheckpointSeq(journey) {
  const cps = (journey?.stageCheckpoints && typeof journey.stageCheckpoints === 'object')
    ? Object.values(journey.stageCheckpoints)
    : [];
  const maxSeq = cps.reduce((m, row) => Math.max(m, Number(row?.seq || 0)), 0);
  return maxSeq + 1;
}

export function recordStageCheckpointExport(journey, stage, report, now = new Date()) {
  if (!journey || !stage) return {};
  if (!journey.stageCheckpoints || typeof journey.stageCheckpoints !== 'object' || Array.isArray(journey.stageCheckpoints)) {
    journey.stageCheckpoints = {};
  }
  const existing = journey.stageCheckpoints[stage];
  const seq = Number(report?.checkpoint_seq || existing?.seq || nextCheckpointSeq(journey));
  const exportedAt = now instanceof Date ? now.toISOString() : String(now || new Date().toISOString());
  journey.stageCheckpoints[stage] = {
    stage,
    seq,
    exportedAt,
    reportId: report?.report_id || `report:${journey.id}:checkpoint:${stage}`,
    ratedCount: Number(report?.total_rated_attempts || 0),
  };
  return journey.stageCheckpoints;
}

export function buildStageCheckpointReport({
  stage,
  data,
  journey,
  buildBattleReportFn,
  journeyReadings = [],
  journeyVocabularyTasks = [],
  journeyTransferAttempts = [],
  journeyReadingMarks = [],
  inferredWeaknesses = [],
  radioSessionLog = null,
  companionEvidence = null,
  streamAQueue = [],
  activeSession = undefined,
  appVersion = '22.4.2',
  now = new Date(),
} = {}) {
  if (!journey || !stage || typeof buildBattleReportFn !== 'function') return null;
  const isoNow = now instanceof Date ? now.toISOString() : String(now || new Date().toISOString());
  const d = data || {};
  const liveSession = activeSession !== undefined ? activeSession : (d.activeSession || null);
  const includeActiveSession = Boolean(liveSession && liveSession.id && liveSession.journeyId === journey.id);
  const ids = [...new Set(safeArray(journey.sessionIds))];
  if (includeActiveSession && !ids.includes(liveSession.id)) {
    ids.push(liveSession.id);
  }
  const sessions = safeArray(d.sessions).filter(s => ids.includes(s.id));
  const activeSessionAlreadyInSessions = includeActiveSession && sessions.some(s => s.id === liveSession.id);
  const attempts = safeArray(d.attempts).filter(a => ids.includes(a.sessionId));
  const activeMs =
    sessions.reduce((sum, item) => sum + Number(item.activeMs || 0), 0) +
    (includeActiveSession && !activeSessionAlreadyInSessions ? Number(liveSession.activeMs || 0) : 0) +
    Number(journey.vocabularyMs || 0) +
    Number(journey.readingMs || 0) +
    Number(journey.speechMs || 0) +
    Number(journey.transferMs || 0) +
    Number(journey.spellingMs || 0) +
    Number(journey.complexLabMs || 0) +
    Number(journey.comicTheaterMs || 0);

  const sessionId = `${journey.id}:checkpoint:${stage}`;
  const session = {
    id: sessionId,
    startedAt: journey.startedAt || isoNow,
    endedAt: isoNow,
    activeMs,
    mode: 'journey_checkpoint',
    scope: `stage:${stage}`,
    packId: journey.packId || d.dailyPack?.packId || null,
  };
  const readingIds = new Set(safeArray(journeyReadings).map(r => r.id));

  const report = buildBattleReportFn({
    session,
    attempts,
    items: safeArray(d.items),
    allowedSessionIds: ids,
    readingMarks: safeArray(journeyReadingMarks),
    readings: safeArray(journeyReadings),
    readingChecks: safeArray(d.readingChecks).filter(c => readingIds.has(c.readingId)),
    readingRetellingAttempts: safeArray(d.readingRetellingAttempts).filter(r => readingIds.has(r.readingId)),
    weaknesses: safeArray(inferredWeaknesses),
    transferAttempts: safeArray(journeyTransferAttempts),
    readingRecallAttempts: safeArray(journey.readingRecallAttempts),
    readingCompletedIds: safeArray(journey.readingDoneIds),
    readingPartialIds: safeArray(journey.readingPartialIds),
    readingMs: Number(journey.readingMs || 0),
    readingMsById: journey.readingMsById || null,
    spellingAttempts: safeArray(journey.spellingAttempts),
    listeningDiagnostics: safeArray(d.listeningDiagnosticAttempts).filter(row => !session.packId || !row?.packId || row.packId === session.packId),
    vocabularyTasks: safeArray(journeyVocabularyTasks),
    vocabularyAttempts: safeArray(journey.vocabularyAttempts),
    originalWordArchive: safeArray(d.dailyPack?.originalWordArchive),
    radioLog: radioSessionLog,
    manualReviewMarks: safeArray(d.manualReviewMarks),
    complexLabProgress: d.complexLabProgress || null,
    comicTheaterAttempts: safeArray(journey.comicTheaterAttempts),
    companionEvidence,
    masteredVocabWords: safeArray(d.masteredVocabWords),
    streamAQueue: safeArray(streamAQueue),
    mutedWordsUntil: d.mutedWordsUntil || {},
    fsrsState: d.fsrsState || {},
    vocabAuditLog: safeArray(d.vocabAuditLog),
    dualChannelBridge: d.dualChannelBridge || null,
    deferredSpeakingChecks: journey?.deferredSpeakingChecks || d.deferredSpeakingChecks || [],
    timezone: 'Asia/Shanghai',
    appVersion,
    now: now instanceof Date ? now : new Date(isoNow),
  });

  const existingSeq = Number(journey.stageCheckpoints?.[stage]?.seq || 0);
  const seq = existingSeq > 0 ? existingSeq : nextCheckpointSeq(journey);
  const stageLabel = STAGE_CHECKPOINT_LABELS[stage] || stage;
  const completedStages = safeArray(journey.completed).map(x => ({
    ...x,
    label: STAGE_CHECKPOINT_LABELS[x.stage] || x.stage,
  }));

  report.report_id = `report:${journey.id}:checkpoint:${stage}`;
  report.session_id = sessionId;
  report.report_scope = 'stage_checkpoint';
  report.is_partial_journey = true;
  report.journey_id = journey.id;
  report.checkpoint_stage = stage;
  report.checkpoint_stage_label = stageLabel;
  report.checkpoint_seq = seq;
  report.checkpoint_exported_at = isoNow;
  report.checkpoint_completed_stages = completedStages.map(x => x.stage);
  report.module_coverage = completedStages;
  report.modules_completed = completedStages.filter(x => x.status === 'completed').length;
  report.modules_planned = safeArray(journey.steps).length;
  report.reading_completed = safeArray(journey.readingDoneIds).filter(id => !safeArray(journey.readingPartialIds).includes(id)).length;
  report.reading_partial = safeArray(journey.readingPartialIds);
  report.reading_seconds = Math.round(Number(journey.readingMs || 0) / 1000);
  const activeTimeByDay = {};
  const daySources = [
    ...sessions,
    ...(includeActiveSession && !activeSessionAlreadyInSessions ? [liveSession] : []),
    ...['vocabulary', 'reading', 'speech', 'transfer', 'spelling', 'complexLab', 'comicTheater'].map(prefix => ({
      activeByDay: journey[`${prefix}ActiveByDay`],
    })),
  ];
  for (const row of daySources) {
    if (!row?.activeByDay || typeof row.activeByDay !== 'object' || Array.isArray(row.activeByDay)) continue;
    for (const [day, ms] of Object.entries(row.activeByDay)) {
      const val = Math.max(0, Number(ms) || 0);
      if (val > 0) activeTimeByDay[day] = (activeTimeByDay[day] || 0) + val;
    }
  }
  report.active_time_by_day = activeTimeByDay;
  report.unallocated_active_ms = Math.max(0, activeMs - Object.values(activeTimeByDay).reduce((a, b) => a + b, 0));
  report.target_minutes = journey.targetMinutes;
  report.checkpoint_note = `[Stage Checkpoint #${seq} | ${stageLabel}] Incremental battle report covering training and error evidence through "${stageLabel}" (journey_id=${journey.id}). Ingest incrementally by report_id / attempt_id to schedule early review; remaining stages can be uploaded incrementally or merged automatically via the final full report.`;
  return report;
}

export function appendCheckpointHeaderToMarkdown(md, report) {
  const base = String(md || '');
  if (!report || report.report_scope !== 'stage_checkpoint') return base;
  const header = [
    `> **Stage Checkpoint Report #${report.checkpoint_seq || 1} (${report.checkpoint_stage_label || report.checkpoint_stage})**`,
    `> \`journey_id\`: \`${report.journey_id || ''}\` · \`is_partial_journey\`: \`true\` · Stages completed: ${report.modules_completed || 0}/${report.modules_planned || 0}`,
    `> ${report.checkpoint_note || ''}`,
    '',
  ].join('\n');
  return `${header}${base}`;
}

export function createStageCheckpointStrip({ stages = [], onExportZip, onCopyMarkdown } = {}) {
  if (typeof document === 'undefined' || !Array.isArray(stages) || !stages.length) return null;
  const wrap = document.createElement('div');
  wrap.className = 'stage-checkpoint-strip';

  const head = document.createElement('div');
  head.className = 'stage-checkpoint-head';
  const title = document.createElement('span');
  title.className = 'stage-checkpoint-title';
  title.textContent = '📤 Stage Checkpoint Export · Send as You Finish';
  const sub = document.createElement('span');
  sub.className = 'tiny stage-checkpoint-sub';
  sub.textContent = 'Send to Gemini early to schedule review; the full final report stays available when all stages finish.';
  head.append(title, sub);
  wrap.append(head);

  const list = document.createElement('div');
  list.className = 'stage-checkpoint-pills';
  for (const st of stages) {
    const item = document.createElement('div');
    item.className = `stage-checkpoint-item${st.exported ? ' is-exported' : ''}`;

    const label = document.createElement('span');
    label.className = 'stage-checkpoint-name';
    const icon = (st.status === 'completed' || st.status === 'partial') ? '✓' : '◐';
    label.textContent = `${icon} ${st.label}${st.exported ? ' (Exported)' : ''}`;

    const acts = document.createElement('div');
    acts.className = 'stage-checkpoint-actions';

    const zipBtn = document.createElement('button');
    zipBtn.type = 'button';
    zipBtn.className = st.exported ? 'btn ghost small-btn' : 'btn secondary small-btn';
    zipBtn.textContent = st.exported ? 'Re-export ZIP' : 'Export ZIP';
    zipBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof onExportZip === 'function') onExportZip(st.stage);
    });

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn ghost small-btn';
    copyBtn.textContent = 'Copy Text';
    copyBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (typeof onCopyMarkdown === 'function') onCopyMarkdown(st.stage);
    });

    acts.append(zipBtn, copyBtn);
    item.append(label, acts);
    list.append(item);
  }
  wrap.append(list);
  return wrap;
}
