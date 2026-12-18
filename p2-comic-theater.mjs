/**
 * YanDao v21.6.0 — Comic Theater Storytelling
 * Standalone pure-ESM UI & session-state module.
 * Zero external dependencies · iOS Safari safe · Strict no-spoiler guard.
 */

export const COMIC_MODE_META = Object.freeze({
  missing_panel: Object.freeze({
    id: 'missing_panel',
    label: 'Missing-Panel Deduction',
    subtitle: 'Infer the hidden Panel 4 twist',
    icon: '🧩',
  }),
  aperture_gambit: Object.freeze({
    id: 'aperture_gambit',
    label: 'Aperture Gambit',
    subtitle: 'Explain the trade-off and hidden move',
    icon: '♟️',
  }),
  silent_chain: Object.freeze({
    id: 'silent_chain',
    label: 'Silent Chain',
    subtitle: 'Connect all 4 panels into one causal story',
    icon: '🎬',
  }),
  boss_remix: Object.freeze({
    id: 'boss_remix',
    label: 'Weekly Boss Remix',
    subtitle: 'Optional Sunday multi-clue challenge',
    icon: '👑',
  }),
});

const DEFAULT_CONNECTORS = Object.freeze([
  'consequently',
  'whereas',
  'in retrospect',
]);

export function escHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function clean(value) {
  return String(value ?? '').trim();
}

function normalizeWordKey(word) {
  return clean(word).toLowerCase();
}

function normalizeObligatoryWords(prompt) {
  const raw = prompt?.obligatoryWords || prompt?.obligatory_words || prompt?.targetWords || prompt?.target_words || [];
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => {
      if (typeof entry === 'string') {
        const word = clean(entry);
        return word ? { word, hintEn: '', ipa: '' } : null;
      }
      if (!entry || typeof entry !== 'object') return null;
      const word = clean(entry.word || entry.target || entry.term || entry.text);
      if (!word) return null;
      const hintEn = clean(
        entry.hintEn ?? entry.hint_en ?? entry.glossEn ?? entry.gloss_en ?? entry.microGloss ?? entry.micro_gloss ?? ''
      );
      const ipa = clean(entry.ipa || '');
      return { word, hintEn, ipa };
    })
    .filter(Boolean);
}

function normalizeConnectors(prompt) {
  const raw = prompt?.connectors || prompt?.connectorSpark || prompt?.connector_spark || prompt?.logicalConnectors || prompt?.logical_connectors;
  if (Array.isArray(raw)) {
    const list = raw.map((c) => clean(typeof c === 'object' ? (c?.text || c?.label || c?.word) : c)).filter(Boolean);
    if (list.length) return list.slice(0, 6);
  }
  return [...DEFAULT_CONNECTORS];
}

function formatPlanLabel(seconds, running) {
  const sec = Math.max(0, Math.round(Number(seconds) || 0));
  if (running) {
    return sec > 0 ? `Planning ${sec}s` : "Time's Up · Speak";
  }
  return sec > 0 ? `${sec}s Silent Plan` : 'Restart 60s Plan';
}

export function createComicTheaterSessionState(prompt = {}) {
  const p = prompt && typeof prompt === 'object' ? prompt : {};
  const rawPlanning = Number(p.planningSeconds ?? p.planning_seconds);
  const planningLeftSec = Number.isFinite(rawPlanning) && rawPlanning > 0 ? Math.round(rawPlanning) : 60;
  return {
    promptId: clean(p.id || p.promptId || p.prompt_id) || 'comic-prompt-1',
    tappedWords: [],
    hintPeekedWords: [],
    ttsPlayedWords: [],
    connectorSparkOpened: false,
    planningLeftSec,
    planningRunning: false,
    modelUnlocked: false,
    startedAt: Date.now(),
  };
}

export function toggleComicWordTapped(session, word) {
  if (!session || typeof session !== 'object') return session;
  const trimmed = clean(word);
  if (!trimmed) return session;
  const key = normalizeWordKey(trimmed);
  const list = Array.isArray(session.tappedWords) ? [...session.tappedWords] : [];
  const idx = list.findIndex((item) => normalizeWordKey(item) === key);
  if (idx >= 0) {
    list.splice(idx, 1);
  } else {
    list.push(trimmed);
  }
  session.tappedWords = list;
  return session;
}

export function markComicWordHintPeeked(session, word) {
  if (!session || typeof session !== 'object') return session;
  const trimmed = clean(word);
  if (!trimmed) return session;
  const key = normalizeWordKey(trimmed);
  const list = Array.isArray(session.hintPeekedWords) ? [...session.hintPeekedWords] : [];
  if (!list.some((item) => normalizeWordKey(item) === key)) {
    list.push(trimmed);
  }
  session.hintPeekedWords = list;
  return session;
}

export function markComicWordTtsPlayed(session, word) {
  if (!session || typeof session !== 'object') return session;
  const trimmed = clean(word);
  if (!trimmed) return session;
  const key = normalizeWordKey(trimmed);
  const list = Array.isArray(session.ttsPlayedWords) ? [...session.ttsPlayedWords] : [];
  if (!list.some((item) => normalizeWordKey(item) === key)) {
    list.push(trimmed);
  }
  session.ttsPlayedWords = list;
  return session;
}

export function buildComicAttemptPayload({
  prompt = {},
  session = {},
  packId = null,
  journeyId = null,
  recordingIds = [],
  elapsedSeconds = null,
  durationMs = null,
} = {}) {
  const p = prompt && typeof prompt === 'object' ? prompt : {};
  const s = session && typeof session === 'object' ? session : {};
  const promptId = clean(p.id || p.promptId || p.prompt_id || s.promptId) || 'comic-prompt-1';
  const modeKey = clean(p.mode);
  const mode = COMIC_MODE_META[modeKey] ? modeKey : (modeKey || 'missing_panel');
  const obligatory = normalizeObligatoryWords(p);
  const obligatoryWords = obligatory.map((item) => item.word);
  const tappedWords = Array.isArray(s.tappedWords) ? [...new Set(s.tappedWords.map(clean).filter(Boolean))] : [];
  const hintPeekedWords = Array.isArray(s.hintPeekedWords) ? [...new Set(s.hintPeekedWords.map(clean).filter(Boolean))] : [];
  const ttsPlayedWords = Array.isArray(s.ttsPlayedWords) ? [...new Set(s.ttsPlayedWords.map(clean).filter(Boolean))] : [];
  const cleanRecordings = Array.isArray(recordingIds)
    ? [...new Set(recordingIds.map((r) => clean(r && typeof r === 'object' ? (r.id ?? r.recordingId ?? '') : r)).filter(Boolean))]
    : [];

  const nowMs = Date.now();
  const startedAt = Number.isFinite(Number(s.startedAt)) ? Number(s.startedAt) : nowMs;
  const resolvedDurationMs = Number.isFinite(Number(durationMs)) && Number(durationMs) >= 0
    ? Math.round(Number(durationMs))
    : (Number.isFinite(Number(elapsedSeconds)) && Number(elapsedSeconds) >= 0
      ? Math.round(Number(elapsedSeconds) * 1000)
      : Math.max(0, nowMs - startedAt));
  const resolvedElapsedSeconds = Number.isFinite(Number(elapsedSeconds)) && Number(elapsedSeconds) >= 0
    ? Math.round(Number(elapsedSeconds))
    : Math.round(resolvedDurationMs / 1000);
  const submittedAt = new Date(nowMs).toISOString();

  return {
    id: `comic:${promptId}:${nowMs}`,
    promptId,
    prompt_id: promptId,
    packId: clean(packId) || null,
    pack_id: clean(packId) || null,
    journeyId: clean(journeyId) || null,
    journey_id: clean(journeyId) || null,
    mode,
    title: clean(p.title),
    missionEn: clean(p.missionEn || p.mission_en),
    mission_en: clean(p.missionEn || p.mission_en),
    obligatoryWords,
    obligatory_words: obligatoryWords,
    tappedWords,
    tapped_words: tappedWords,
    tappedCount: tappedWords.length,
    tapped_count: tappedWords.length,
    totalObligatoryWords: obligatoryWords.length,
    hintPeeked: hintPeekedWords.length > 0,
    hint_peeked: hintPeekedWords.length > 0,
    hintPeekedCount: hintPeekedWords.length,
    hint_peeked_count: hintPeekedWords.length,
    hintPeekedWords,
    hint_peeked_words: hintPeekedWords,
    ttsPlayedWords,
    tts_played_words: ttsPlayedWords,
    connectorSparkOpened: Boolean(s.connectorSparkOpened),
    connector_spark_opened: Boolean(s.connectorSparkOpened),
    planningLeftSec: Number.isFinite(Number(s.planningLeftSec)) ? Math.max(0, Math.round(Number(s.planningLeftSec))) : 0,
    planning_left_sec: Number.isFinite(Number(s.planningLeftSec)) ? Math.max(0, Math.round(Number(s.planningLeftSec))) : 0,
    modelUnlocked: Boolean(s.modelUnlocked),
    model_unlocked: Boolean(s.modelUnlocked),
    recordingIds: cleanRecordings,
    recording_ids: cleanRecordings,
    durationSeconds: resolvedElapsedSeconds,
    duration_seconds: resolvedElapsedSeconds,
    elapsedSeconds: resolvedElapsedSeconds,
    elapsed_seconds: resolvedElapsedSeconds,
    durationMs: resolvedDurationMs,
    duration_ms: resolvedDurationMs,
    submittedAt,
    submitted_at: submittedAt,
    counts_as_mastery_k: false,
  };
}

export function renderComicTheaterMarkup({
  prompt = {},
  index = 0,
  total = 1,
  imageUrl = undefined,
  session = null,
  recordingHtml = '',
  isSaved = false,
} = {}) {
  const p = prompt && typeof prompt === 'object' ? prompt : {};
  const s = session && typeof session === 'object' ? session : createComicTheaterSessionState(p);
  const promptId = clean(p.id || p.promptId || p.prompt_id || s.promptId) || 'comic-prompt-1';
  const modeKey = clean(p.mode);
  const modeMeta = COMIC_MODE_META[modeKey] || COMIC_MODE_META.missing_panel;
  const safeIndex = Math.max(0, Number(index) || 0);
  const safeTotal = Math.max(1, Number(total) || 1);
  const title = clean(p.title);
  const missionEn = clean(p.missionEn || p.mission_en);
  const resolvedImg = imageUrl !== undefined ? clean(imageUrl) : clean(p.imageUrl || p.image_url);
  const isZoomed = Boolean(s.imageZoomed);
  const planningLeftSec = Number.isFinite(Number(s.planningLeftSec)) ? Math.max(0, Math.round(Number(s.planningLeftSec))) : 60;
  const planningRunning = Boolean(s.planningRunning);
  const planLabel = formatPlanLabel(planningLeftSec, planningRunning);

  const words = normalizeObligatoryWords(p);
  const tappedSet = new Set((Array.isArray(s.tappedWords) ? s.tappedWords : []).map(normalizeWordKey));
  const peekedSet = new Set((Array.isArray(s.hintPeekedWords) ? s.hintPeekedWords : []).map(normalizeWordKey));
  const usedCount = words.filter((w) => tappedSet.has(normalizeWordKey(w.word))).length;

  const connectors = normalizeConnectors(p);
  const sparkOpenAttr = s.connectorSparkOpened ? ' open' : '';

  const unlocked = Boolean(s.modelUnlocked || isSaved);
  const modelTranscript = clean(
    p.modelNarrationEn ?? p.model_narration_en ?? p.modelTranscript ?? p.model_transcript ?? p.modelAnswer ?? p.model_answer ?? ''
  );
  const modelAudioUrl = clean(p.modelAudioUrl ?? p.model_audio_url ?? '');

  const stageContent = resolvedImg
    ? `<button type="button" class="comic-theater-img-btn" data-comic-zoom aria-expanded="${isZoomed ? 'true' : 'false'}" aria-label="${escHtml(isZoomed ? 'Reset 4-panel comic zoom' : 'Zoom in on 4-panel comic')}">
        <img class="comic-theater-img" src="${escHtml(resolvedImg)}" alt="${escHtml(title || '2x2 Comic Story')}" loading="eager" decoding="async" />
        <span class="comic-theater-zoom-badge">${isZoomed ? 'Tap to Reset' : 'Tap to Zoom'}</span>
      </button>`
    : `<button type="button" class="comic-theater-placeholder" data-comic-zoom aria-expanded="${isZoomed ? 'true' : 'false'}" aria-label="4-panel comic placeholder">
        <span class="comic-theater-placeholder-grid" aria-hidden="true">
          <span class="comic-theater-placeholder-cell">1</span>
          <span class="comic-theater-placeholder-cell">2</span>
          <span class="comic-theater-placeholder-cell">3</span>
          <span class="comic-theater-placeholder-cell">${modeMeta.id === 'missing_panel' ? '?' : '4'}</span>
        </span>
        <span class="comic-theater-placeholder-caption">Comic image unavailable — narrate using the prompt and obligatory words</span>
      </button>`;

  const wordChipsHtml = words.map((entry) => {
    const key = normalizeWordKey(entry.word);
    const isUsed = tappedSet.has(key);
    const isPeeked = peekedSet.has(key);
    const hintText = entry.hintEn || 'Use this target word naturally in your story.';
    return `<div class="comic-theater-chip-item${isUsed ? ' is-used' : ''}">
      <div class="comic-theater-chip-row">
        <button type="button" class="comic-theater-chip${isUsed ? ' is-used' : ''}" data-comic-word-tap="${escHtml(entry.word)}" aria-pressed="${isUsed ? 'true' : 'false'}">
          <span class="comic-theater-chip-check" aria-hidden="true">${isUsed ? '✓' : '○'}</span>
          <span class="comic-theater-chip-word">${escHtml(entry.word)}</span>
        </button>
        <button type="button" class="comic-theater-chip-action" data-comic-word-hint="${escHtml(entry.word)}" aria-expanded="${isPeeked ? 'true' : 'false'}" aria-label="English micro-gloss for ${escHtml(entry.word)}" title="English hint">?</button>
        <button type="button" class="comic-theater-chip-action" data-comic-word-tts="${escHtml(entry.word)}" aria-label="Pronounce ${escHtml(entry.word)}" title="Pronounce">🔊</button>
      </div>
      ${isPeeked ? `<p class="comic-theater-chip-hint" lang="en">${escHtml(hintText)}</p>` : ''}
    </div>`;
  }).join('');

  const connectorPillsHtml = connectors
    .map((conn) => `<span class="comic-theater-connector-pill" lang="en">${escHtml(conn)}</span>`)
    .join('');

  const submitLabel = isSaved
    ? (safeIndex + 1 < safeTotal ? 'Next Scene →' : 'Finish Theater')
    : 'Save & Unlock Model';

  const modelUnlockHtml = unlocked
    ? `<section class="comic-theater-model-card" aria-label="C1 Model Narration">
        <div class="comic-theater-model-head">
          <span class="comic-theater-model-badge">✨ C1 Model Unlocked</span>
          <button type="button" class="comic-theater-model-audio-btn" data-comic-play-model${modelAudioUrl ? ` data-audio-url="${escHtml(modelAudioUrl)}"` : ''}>🎧 Play C1 Model Narration</button>
        </div>
        ${modelTranscript
          ? `<details class="comic-theater-model-transcript">
              <summary class="comic-theater-model-summary">Show C1 Model Transcript</summary>
              <p class="comic-theater-model-text" lang="en">${escHtml(modelTranscript)}</p>
            </details>`
          : ''}
      </section>`
    : '';

  return `<section class="comic-theater-card" data-comic-prompt-id="${escHtml(promptId)}" data-comic-mode="${escHtml(modeMeta.id)}">
  <header class="comic-theater-topbar">
    <div class="comic-theater-topbar-row">
      <span class="comic-theater-mode-pill" title="${escHtml(modeMeta.subtitle)}">
        <span class="comic-theater-mode-icon" aria-hidden="true">${escHtml(modeMeta.icon)}</span>
        <span class="comic-theater-mode-label">${escHtml(modeMeta.label)}</span>
        <span class="comic-theater-progress">${safeIndex + 1}/${safeTotal}</span>
      </span>
      <button type="button" class="comic-theater-plan-btn${planningRunning ? ' is-running' : ''}" data-comic-plan-toggle aria-pressed="${planningRunning ? 'true' : 'false'}">
        <span aria-hidden="true">⏱</span>
        <span>${escHtml(planLabel)}</span>
      </button>
    </div>
    ${title ? `<h3 class="comic-theater-title">${escHtml(title)}</h3>` : ''}
    ${missionEn ? `<div class="comic-theater-mission" lang="en"><span class="comic-theater-mission-tag">MISSION</span><span class="comic-theater-mission-text">${escHtml(missionEn)}</span></div>` : ''}
  </header>

  <div class="comic-theater-stage">
    <div class="comic-theater-frame${isZoomed ? ' is-zoomed' : ''}">
      ${stageContent}
    </div>
  </div>

  <div class="comic-theater-dock" aria-label="Obligatory Words Dock">
    <div class="comic-theater-dock-head">
      <span class="comic-theater-dock-title">Obligatory Words</span>
      <span class="comic-theater-counter" data-comic-word-counter>${usedCount}/${words.length}</span>
    </div>
    <div class="comic-theater-chip-list">
      ${wordChipsHtml}
    </div>
  </div>

  <details class="comic-connector-spark" data-comic-connector-toggle${sparkOpenAttr}>
    <summary class="comic-theater-spark-summary">Connector Spark</summary>
    <div class="comic-theater-connector-list">
      ${connectorPillsHtml}
    </div>
  </details>

  <div class="comic-theater-recording-slot">
    ${recordingHtml || ''}
  </div>

  <div class="comic-theater-actions">
    <button type="button" class="comic-theater-submit-btn${isSaved ? ' is-saved' : ''}" data-comic-submit>${escHtml(submitLabel)}</button>
  </div>

  ${modelUnlockHtml}
</section>`;
}
