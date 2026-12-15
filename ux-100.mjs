/**
 * ux-100.mjs — Pure, deterministic UX helpers for YanDao v19.5.0
 * Covers: #1-#10 Home/Return/Env, #2 Deferred Speaking, #4/#57 Audio Compare,
 * #5/#65/#66 Minimal Word Diff, #8/#71/#80 End-of-Day Continuation,
 * #63 Cursor-Preserving Dictation, #76 Weekly 3-Pair Evidence.
 */

export function insertDictationAtCursor(currentValue = '', spokenText = '', selStart = null, selEnd = null) {
  const base = String(currentValue || '');
  const spoken = String(spokenText || '').trim();
  if (!spoken) return { value: base, caret: base.length };
  const start = Number.isInteger(selStart) ? Math.max(0, Math.min(base.length, selStart)) : base.length;
  const end = Number.isInteger(selEnd) ? Math.max(start, Math.min(base.length, selEnd)) : start;
  const before = base.slice(0, start);
  const after = base.slice(end);
  const needLeadSpace = before.length > 0 && !/\s$/.test(before);
  const needTrailSpace = after.length > 0 && !/^\s/.test(after);
  const inserted = `${needLeadSpace ? ' ' : ''}${spoken}${needTrailSpace ? ' ' : ''}`;
  const value = before + inserted + after;
  const caret = before.length + (needLeadSpace ? 1 : 0) + spoken.length;
  return { value, caret };
}

function tokenizeWords(text = '') {
  return String(text || '').trim().split(/\s+/).filter(Boolean);
}

function normalizeToken(tok = '') {
  return String(tok || '').toLowerCase().replace(/^[^\w']+|[^\w']+$/g, '');
}

export function buildWordDiffHighlight(original = '', reference = '', { accepted = [] } = {}) {
  const origStr = String(original || '').trim();
  const refStr = String(reference || '').trim();
  const normOrig = origStr.toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  const normRef = refStr.toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '');
  const acceptedList = (Array.isArray(accepted) ? accepted : []).map(x =>
    String(x || '').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[.!?]+$/, '')
  ).filter(Boolean);

  const isExact = Boolean(normOrig && normRef && normOrig === normRef);
  const isValidAlternative = Boolean(!isExact && normOrig && acceptedList.includes(normOrig));

  const origWords = tokenizeWords(origStr);
  const refWords = tokenizeWords(refStr);
  const origNorms = origWords.map(normalizeToken);
  const refNorms = refWords.map(normalizeToken);

  // LCS matrix for minimal word-level diff
  const m = origNorms.length;
  const n = refNorms.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] = origNorms[i] === refNorms[j]
        ? dp[i + 1][j + 1] + 1
        : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const origMatched = new Set();
  const refMatched = new Set();
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (origNorms[i] === refNorms[j]) {
      origMatched.add(i);
      refMatched.add(j);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }

  const originalTokens = origWords.map((word, idx) => ({ word, changed: !origMatched.has(idx) }));
  const referenceTokens = refWords.map((word, idx) => ({ word, changed: !refMatched.has(idx) }));
  const removed = originalTokens.filter(t => t.changed).map(t => t.word);
  const added = referenceTokens.filter(t => t.changed).map(t => t.word);

  let statusLabel = 'Review minimal edits';
  let primaryDiffSummary = '';
  if (isExact) {
    statusLabel = 'Exact match';
    primaryDiffSummary = 'Your phrasing matches the model response verbatim.';
  } else if (isValidAlternative) {
    statusLabel = 'Your phrasing works too';
    primaryDiffSummary = 'Your phrasing works well; below is another natural alternative for reference.';
  } else if (removed.length || added.length) {
    primaryDiffSummary = `Key edit: ${removed.length ? `original "${removed.slice(0, 4).join(' ')}"` : 'missing'} → more natural "${added.slice(0, 4).join(' ')}"`;
  }

  return {
    isExact,
    isValidAlternative,
    statusLabel,
    primaryDiffSummary,
    originalTokens,
    referenceTokens
  };
}

export function buildHomeResumeBanner(data = {}) {
  const j = data?.dailyJourney || null;
  const pack = data?.dailyPack || null;
  const deferred = (Array.isArray(data?.deferredSpeaking) ? data.deferredSpeaking : []).filter(x => x && x.status === 'deferred_speaking');
  const myAudioCount = Array.isArray(data?.myAudioTracks) ? data.myAudioTracks.length : 0;

  let primaryLabel = pack ? "Start / Resume Today's Session" : "Start Today's Session";
  let draftPreview = '';
  let lastLeaveReceipt = '';

  if (j && !j.finishedAt) {
    const stage = j.steps?.[j.index] || '';
    if (stage === 'reading') {
      const doneCount = Array.isArray(j.readingDoneIds) ? j.readingDoneIds.length : 0;
      primaryLabel = `Resume Reading #${doneCount + 1}`;
    } else if (stage === 'transfer') {
      const tIdx = Number(j.transferIndex) || 0;
      primaryLabel = `Resume Transfer · #${tIdx + 1}`;
      if (String(j.transferDraft || '').trim()) {
        const clean = String(j.transferDraft).trim();
        draftPreview = `Saved draft: "${clean.slice(0, 42)}${clean.length > 42 ? '…' : ''}"`;
      }
      const lastAttempt = Array.isArray(j.transferAttempts) ? j.transferAttempts.at(-1) : null;
      if (lastAttempt && !lastAttempt.retryAnswer && (lastAttempt.firstAnswer || lastAttempt.recordingIds?.length)) {
        lastLeaveReceipt = `Last session: first attempt saved${lastAttempt.recordingIds?.length ? ' with local audio' : ''}; retry pending.`;
      }
    } else if (stage === 'vocabulary') {
      const vTasks = Array.isArray(pack?.vocabularyPractice) ? pack.vocabularyPractice : [];
      const attemptedIds = new Set([
        ...(Array.isArray(j.vocabularyAttempts) ? j.vocabularyAttempts : []),
        ...(Array.isArray(data?.vocabularyAttempts) ? data.vocabularyAttempts.filter(r => r && r.packId === j.packId) : [])
      ].map(r => r?.taskId).filter(Boolean));
      let nextIdx = Math.max(0, Number(j.vocabularyIndex) || 0);
      if (vTasks.length) {
        const firstUnanswered = vTasks.findIndex((t, i) => i >= nextIdx && !attemptedIds.has(t?.id));
        if (firstUnanswered >= 0) nextIdx = firstUnanswered;
        else if (vTasks.every(t => attemptedIds.has(t?.id))) nextIdx = vTasks.length;
      }
      primaryLabel = vTasks.length && nextIdx >= vTasks.length
        ? 'Finish Vocab → Next Stage'
        : `Resume Vocab · #${nextIdx + 1}`;

    } else if (stage === 'speech') {
      primaryLabel = 'Resume Speech Shadowing';
    } else if (stage === 'complexLab') {
      primaryLabel = 'Resume Complex Imitation';
    } else if (stage === 'sentences') {
      primaryLabel = 'Resume Sentences & Listening';
    }
  } else if (data?.activeSession) {
    primaryLabel = `Resume Session (#${(Number(data.activeSession.index) || 0) + 1})`;
  }

  const silentModules = [];
  if (pack?.readings?.length || data?.readings?.length) silentModules.push('Reading');
  if (pack?.vocabularyPractice?.length || data?.items?.length) silentModules.push('Vocab / Writing');
  const speakingNeeded = (Array.isArray(pack?.transferTasks) ? pack.transferTasks : [])
    .filter(t => ['speaking', 'reading_to_speaking', 'retelling'].includes(t?.taskType)).length + deferred.length;
  const envSummary = `Silent-ready: ${silentModules.length ? silentModules.join(', ') : 'Pocket Radio captions'} · Speaking: ${speakingNeeded} · Local Audio: ${myAudioCount}`;

  const deferredSummary = deferred.length
    ? `${deferred.length} speaking retell${deferred.length > 1 ? 's' : ''} queued (~${Math.max(1, deferred.length)} min)`
    : '';

  return {
    primaryLabel,
    draftPreview,
    envSummary,
    deferredCount: deferred.length,
    deferredSummary,
    lastLeaveReceipt
  };
}

export function buildEndOfDayContinuationCue(data = {}) {
  const unclearMarks = Array.isArray(data?.radioUnclearMarks) ? data.radioUnclearMarks : [];
  const replayedMark = unclearMarks.find(m => m && (m.resolved || Number(m.replayedCount) > 0) && m.sentenceText);
  if (replayedMark) {
    return {
      headline: `You missed "${replayedMark.sentenceText.slice(0, 60)}" in today's audio and caught it after ${Math.max(1, Number(replayedMark.replayedCount) || 1)} replay(s). Tomorrow, try using it in your own sentence without peeking.`,
      actionLabel: 'Start here next time',
      actionType: 'radio_mark',
      payload: replayedMark
    };
  }
  const latestMark = unclearMarks.find(m => m && !m.resolved);
  if (latestMark) {
    return {
      headline: `You flagged ${latestMark.sentenceText ? `"${latestMark.sentenceText.slice(0, 56)}"` : `the ${Math.floor(latestMark.timeSec)}s mark`} in "${latestMark.title}" as unclear—start tomorrow's session with a replay.`,
      actionLabel: 'Start here next time',
      actionType: 'radio_mark',
      payload: latestMark
    };
  }
  const moments = Array.isArray(data?.radioMoments) ? data.radioMoments : [];
  if (moments.length > 0) {
    const m = moments[0];
    return {
      headline: `You saved "${m.sentenceText ? m.sentenceText.slice(0, 56) : m.title}"—kick off tomorrow by shadowing this line aloud.`,
      actionLabel: 'Start here next time',
      actionType: 'radio_moment',
      payload: m
    };
  }
  const deferred = (Array.isArray(data?.deferredSpeaking) ? data.deferredSpeaking : []).filter(x => x && x.status === 'deferred_speaking');
  if (deferred.length > 0) {
    return {
      headline: `You have ${deferred.length} deferred speaking prompt(s) queued in your pack—jump right back in whenever you're ready to speak.`,
      actionLabel: 'Speak this prompt next',
      actionType: 'deferred_speaking',
      payload: deferred[0]
    };
  }
  return {
    headline: 'Today\'s training log is saved locally; open Home tomorrow to pick up right where you left off.',
    actionLabel: 'Resume from Home next',
    actionType: 'home',
    payload: null
  };
}

export function buildWeeklyThreePairHighlights(data = {}) {
  const pairs = [];
  const attempts = [
    ...(Array.isArray(data?.transferAttempts) ? data.transferAttempts : []),
    ...(Array.isArray(data?.dailyJourney?.transferAttempts) ? data.dailyJourney.transferAttempts : [])
  ];
  const retried = attempts.filter(a => a && a.firstAnswer && a.retryAnswer);
  if (retried.length > 0) {
    const sample = retried[retried.length - 1];
    pairs.push({
      label: 'First draft → self-revision diff',
      detail: `"${String(sample.firstAnswer).slice(0, 36)}" → "${String(sample.retryAnswer).slice(0, 36)}"`
    });
  }
  const prompted = attempts.filter(a => a && a.hintUsed).length;
  const independent = attempts.filter(a => a && !a.hintUsed && a.rating === 'K').length;
  if (prompted > 0 || independent > 0) {
    pairs.push({
      label: 'Prompted vs. independent recall',
      detail: `Independent K: ${independent} · With hints: ${prompted} (tracked separately)`
    });
  }
  const unclear = Array.isArray(data?.radioUnclearMarks) ? data.radioUnclearMarks : [];
  if (unclear.length > 0) {
    const resolved = unclear.filter(m => m.resolved).length;
    pairs.push({
      label: 'Flagged unclear → resolved on replay',
      detail: `${unclear.length} unclear clip(s) flagged · ${resolved} resolved on replay`
    });
  }
  return pairs.slice(0, 3);
}

export function shouldHideVocabTargetHeader(task = {}) {
  if (!task || !task.target) return true;
  const _targetNormEarly = String(task.target).trim().toLowerCase();
  const _optsEarly = Array.isArray(task.options) ? task.options : [];
  const _optsLeakEarly = _optsEarly.some(o => String(o?.text || '').trim().toLowerCase() === _targetNormEarly);
  if (!_optsLeakEarly && (
    ['meaning_match', 'definition_match', 'synonym_match', 'context_meaning'].includes(String(task.type || '').trim())
    || Boolean(task.antiSpoilerTransformed)
    || /choose\s+the\s+meaning\s+that\s+accurately\s+matches/i.test(String(task.prompt || ''))
  )) {
    return false;
  }
  if ([
    'contextual_cloze', 'reverse_definition', 'collocation_challenge', 'collocation_choice',
    'confusable_words', 'confusable_pair', 'synonym_discrimination', 'phrasal_verb_selection',
    'register_appropriateness', 'morphology_derivation', 'antonym_contrast', 'idiom_in_context',
    'sentence_paraphrase_match', 'word_choice', 'meaning_to_word'
  ].includes(task.type)) {
    return true;
  }
  const targetNorm = String(task.target).trim().toLowerCase();
  const opts = Array.isArray(task.options) ? task.options : [];
  if (opts.some(o => String(o?.text || '').trim().toLowerCase() === targetNorm)) {
    return true;
  }
  const prompt = String(task.prompt || '');
  if (/_{2,}/.test(prompt) || /which one means/i.test(prompt)) {
    return true;
  }
  return false;
}
