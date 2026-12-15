/**
 * P0 Batch 2 Dual-Channel Bridge & Carryover Module (v20.8.5)
 * Pure-additive root ES module covering:
 * - #011: 7-Track Dual-Channel Bridge Panel (Paper <-> Web non-suppressive sync)
 * - #012: Non-Suppressive "Paper ×N" badge on Vocab / Practice / Spelling cards
 * - #013: 1-Tap "Send to Stream A" queue + Battle Report / Feedback JSON export
 * - #014: Cross-Day Unfinished Module Carryover Banner on Home
 */

export const DUAL_CHANNEL_TRACKS = Object.freeze([
  { id: 'vocabulary', label: 'Vocab & Chunks', icon: 'Aa' },
  { id: 'grammar_clauses', label: 'Grammar & Clauses', icon: '§' },
  { id: 'collocations_writing', label: 'Collocations & Writing', icon: '✍' },
  { id: 'reading_comprehension', label: 'Reading', icon: '📖' },
  { id: 'speaking_expression', label: 'Speaking', icon: '🗣' },
  { id: 'pronunciation_speech', label: 'Pronunciation & Speech', icon: '🎙' },
  { id: 'spelling_phonics', label: 'Spelling & Phonics', icon: '🔤' }
]);

const TRACK_MAP = new Map(DUAL_CHANNEL_TRACKS.map(t => [t.id, t]));

const STAGE_LABELS = Object.freeze({
  vocabulary: 'Tap Vocab',
  reading: 'Reading',
  spelling: 'Spelling Forge',
  words: 'Word Drill',
  sentences: 'Sentence Craft',
  listening: 'Blind Listening',
  speech: 'Speech Shadowing',
  complexLab: 'Complex Sentence Lab',
  transfer: 'Transfer Practice'
});

function normKey(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[’'`]/g, "'")
    .replace(/[^a-z0-9\u4e00-\u9fff\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function beijingDateKeyFromIso(isoOrDate) {
  if (!isoOrDate) return null;
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  if (Number.isNaN(d.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(d);
    const y = parts.find(p => p.type === 'year')?.value;
    const m = parts.find(p => p.type === 'month')?.value;
    const day = parts.find(p => p.type === 'day')?.value;
    if (y && m && day) return `${y}-${m}-${day}`;
  } catch {
    // Fallback UTC+8
  }
  const shifted = new Date(d.getTime() + 8 * 3600000);
  return shifted.toISOString().slice(0, 10);
}

/**
 * Safely syncs dailyPack.dualChannelBridge into state.dualChannelBridge if present.
 * Never suppresses any web item.
 */
export function syncDailyPackDualChannelBridge(state, importFn) {
  if (!state || typeof importFn !== 'function') return null;
  const payload = state.dailyPack?.dualChannelBridge;
  if (!payload || typeof payload !== 'object' || payload.schema_version !== 'yandao_unified_dual_channel_v1.0') {
    return null;
  }
  const stamp = String(payload.exported_at_bjt || payload.synced_at || '');
  if (state.dualChannelBridge?.synced_at && stamp && state.dualChannelBridge.synced_at === stamp) {
    return { skipped: true, total: (state.dualChannelBridge.items || []).length };
  }
  try {
    return importFn(state, payload);
  } catch {
    return null;
  }
}

/**
 * #011: Summarize dual-channel bridge items across the 7 canonical tracks.
 */
export function summarizeDualChannelTracks(state) {
  const items = Array.isArray(state?.dualChannelBridge?.items) ? state.dualChannelBridge.items : [];
  const counts = {};
  for (const t of DUAL_CHANNEL_TRACKS) {
    counts[t.id] = { id: t.id, label: t.label, icon: t.icon, count: 0, paperExposures: 0 };
  }
  let totalPaperExposures = 0;
  for (const raw of items) {
    if (!raw || typeof raw !== 'object') continue;
    const trackId = TRACK_MAP.has(raw.track) ? raw.track : 'collocations_writing';
    const exp = Math.max(0, Number(raw.paper_exposures) || 0);
    counts[trackId].count += 1;
    counts[trackId].paperExposures += exp;
    totalPaperExposures += exp;
  }
  return {
    totalItems: items.length,
    totalPaperExposures,
    syncedAt: state?.dualChannelBridge?.synced_at || null,
    paperNeverSuppressesWeb: true,
    tracks: DUAL_CHANNEL_TRACKS.map(t => counts[t.id])
  };
}

/**
 * #012: Find matching paper exposure info for a given web item/task.
 * Pure read-only lookup — strictly non-suppressive (never hides or skips web cards).
 */
export function findPaperExposureForItem(state, candidate) {
  const items = Array.isArray(state?.dualChannelBridge?.items) ? state.dualChannelBridge.items : [];
  if (!items.length || !candidate) return null;

  const rawId = typeof candidate === 'string' ? '' : String(candidate.id || candidate.itemId || '').trim();
  const texts = typeof candidate === 'string'
    ? [candidate]
    : [candidate.target, candidate.word, candidate.targetExpression, candidate.text, candidate.title, candidate.answer]
        .filter(Boolean)
        .map(String);
  const normTexts = texts.map(normKey).filter(t => t.length >= 3);

  for (const row of items) {
    if (!row || typeof row !== 'object') continue;
    const exposures = Math.max(0, Number(row.paper_exposures) || 0);
    if (exposures <= 0) continue;

    if (rawId && row.id && String(row.id).trim() === rawId) {
      return {
        matched: true,
        bridgeId: row.id,
        exposures,
        track: row.track || 'collocations_writing',
        title: row.title || row.right_form || row.id,
        rightForm: row.right_form || '',
        suppressOnWeb: false
      };
    }

    const rowKeys = [row.title, row.right_form, row.wrong_form, row.upgrade_target]
      .filter(Boolean)
      .map(normKey)
      .filter(k => k.length >= 3);

    for (const nt of normTexts) {
      for (const rk of rowKeys) {
        if (nt === rk || (nt.length >= 4 && rk.includes(nt)) || (rk.length >= 4 && nt.includes(rk))) {
          return {
            matched: true,
            bridgeId: row.id,
            exposures,
            track: row.track || 'collocations_writing',
            title: row.title || row.right_form || row.id,
            rightForm: row.right_form || '',
            suppressOnWeb: false
          };
        }
      }
    }
  }
  return null;
}

/**
 * #012: Render non-suppressive badge DOM element.
 */
export function createPaperExposureBadge(exposureInfo) {
  if (!exposureInfo || !exposureInfo.matched || !(exposureInfo.exposures > 0)) return null;
  if (typeof document === 'undefined') return null;
  const badge = document.createElement('div');
  badge.className = 'p0-paper-badge';
  badge.setAttribute('role', 'status');
  badge.textContent = `📄 Paper ×${exposureInfo.exposures} · Full web drill active`;
  return badge;
}

/**
 * #013: Stream A Nightly Print Queue state helpers.
 */
export function getStreamAQueue(state) {
  return Array.isArray(state?.streamAQueue) ? state.streamAQueue.filter(x => x && x.term) : [];
}

export function isInStreamAQueue(state, term) {
  const key = normKey(term);
  if (!key) return false;
  return getStreamAQueue(state).some(item => normKey(item.term) === key);
}

export function toggleStreamAQueueItem(state, entry) {
  if (!state || typeof state !== 'object') return { queued: false, count: 0 };
  const term = String(entry?.term || '').trim();
  const key = normKey(term);
  if (!key) return { queued: false, count: getStreamAQueue(state).length };

  const current = getStreamAQueue(state);
  const idx = current.findIndex(item => normKey(item.term) === key);
  if (idx >= 0) {
    state.streamAQueue = current.filter((_, i) => i !== idx);
    return { queued: false, count: state.streamAQueue.length };
  }
  const activePackId = String(entry.packId || state?.dailyPack?.packId || '').trim();
  const next = {
    id: String(entry.id || `stream-a:${Date.now()}`),
    term,
    kind: String(entry.kind || 'word'),
    note: String(entry.note || '').trim().slice(0, 180),
    source: String(entry.source || 'web_app'),
    packId: activePackId,
    addedAt: new Date().toISOString()
  };
  state.streamAQueue = [...current, next];
  if (activePackId) state.streamAQueuePackId = activePackId;
  return { queued: true, count: state.streamAQueue.length };
}

export function clearStreamAQueue(state) {
  if (!state || typeof state !== 'object') return 0;
  const prev = getStreamAQueue(state).length;
  state.streamAQueue = [];
  return prev;
}

export function resetStreamAQueueForNewPack(state, nextPackId, prevPackId = null) {
  if (!state || typeof state !== 'object') return { cleared: false, clearedCount: 0 };
  const nextId = String(nextPackId || '').trim();
  const prevId = String(prevPackId ?? state.streamAQueuePackId ?? state?.dailyPack?.packId ?? '').trim();
  const queue = getStreamAQueue(state);
  if (!nextId) return { cleared: false, clearedCount: 0 };
  const hasForeignItem = queue.some(item => item?.packId && String(item.packId).trim() !== nextId);
  const packChanged = Boolean(prevId && prevId !== nextId);
  const legacyUnscopedOnNewPack = !prevId && queue.length > 0 && queue.every(item => !item?.packId);
  if ((packChanged || hasForeignItem || legacyUnscopedOnNewPack) && queue.length > 0) {
    const clearedCount = clearStreamAQueue(state);
    state.streamAQueuePackId = nextId;
    return { cleared: true, clearedCount };
  }
  state.streamAQueuePackId = nextId;
  return { cleared: false, clearedCount: 0 };
}

export function formatStreamAQueueMarkdown(state) {
  const list = getStreamAQueue(state);
  if (!list.length) return '';
  const lines = [
    '## Stream A Nightly Print Queue',
    `- queued_count: ${list.length}`,
    ...list.map((item, idx) => {
      const notePart = item.note ? ` — ${item.note}` : '';
      return `${idx + 1}. **${item.term}** (${item.kind})${notePart}`;
    })
  ];
  return lines.join('\n');
}

export function appendStreamAToBattleReport(markdown, state) {
  const base = String(markdown || '');
  const block = formatStreamAQueueMarkdown(state);
  if (!block) return base;
  if (base.includes('## Stream A Nightly Print Queue')) return base;
  return `${base.trimEnd()}\n\n${block}\n`;
}

/**
 * #013: 1-Tap "Send to Stream A" toggle button.
 */
export function createStreamAQueueButton(state, entry, { onChange } = {}) {
  if (typeof document === 'undefined' || !entry?.term) return null;
  const button = document.createElement('button');
  button.type = 'button';
  const syncLabel = () => {
    const active = isInStreamAQueue(state, entry.term);
    button.className = active ? 'btn secondary small-btn p0-stream-a-btn is-queued' : 'btn ghost small-btn p0-stream-a-btn';
    button.textContent = active ? '✅ In Tonight\'s Stream A' : '📌 Send to Stream A';
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  };
  syncLabel();
  button.addEventListener('click', () => {
    const res = toggleStreamAQueueItem(state, entry);
    syncLabel();
    if (typeof onChange === 'function') onChange(res);
  });
  return button;
}

/**
 * #014: Compute cross-day unfinished module carryover summary.
 */
export function computeCarryoverSummary(state, todayKeyInput) {
  const todayKey = todayKeyInput || beijingDateKeyFromIso(new Date());
  if (!state || !todayKey) return { hasCarryover: false, items: [], primaryStage: null, sourceDate: null };

  const dismissed = state.settings?.carryoverDismissedDate === todayKey;
  const items = [];
  let primaryStage = null;
  let sourceDate = null;

  const j = state.dailyJourney;
  if (j && !j.finishedAt && Array.isArray(j.steps) && j.steps.length) {
    const jDate = beijingDateKeyFromIso(j.startedAt) || (typeof state.dailyPack?.date === 'string' ? state.dailyPack.date.slice(0, 10) : null);
    if (jDate && jDate < todayKey) {
      const doneStages = new Set((j.completed || []).filter(c => c && c.status === 'completed').map(c => c.stage));
      const pendingSteps = j.steps.filter(step => !doneStages.has(step));
      if (pendingSteps.length) {
        sourceDate = jDate;
        primaryStage = pendingSteps[0];
        for (const step of pendingSteps) {
          items.push({ type: 'journey_stage', stage: step, label: STAGE_LABELS[step] || step, date: jDate });
        }
      }
    }
  }

  const active = state.activeSession;
  if (active && !active.finishedAt && active.startedAt) {
    const aDate = beijingDateKeyFromIso(active.startedAt);
    if (aDate && aDate < todayKey && (active.queue?.length || 0) > (Number(active.index) || 0)) {
      sourceDate = sourceDate || aDate;
      items.push({
        type: 'active_session',
        stage: active.journeyStage || 'practice',
        label: `Unfinished drill (${Math.max(0, active.queue.length - (Number(active.index) || 0))} left)`,
        date: aDate
      });
    }
  }

  const story = state.paperStoryPractice;
  if (story && !story.finishedAt && story.startedAt) {
    const sDate = beijingDateKeyFromIso(story.startedAt);
    if (sDate && sDate < todayKey) {
      sourceDate = sourceDate || sDate;
      items.push({ type: 'paper_story', stage: 'storyPractice', label: 'Paper Story Companion', date: sDate });
    }
  }

  const deferred = (state.deferredSpeaking || []).filter(d => d && d.status === 'deferred_speaking');
  const oldDeferred = deferred.filter(d => {
    const dk = beijingDateKeyFromIso(d.deferredAt || d.createdAt || d.at);
    return dk && dk < todayKey;
  });
  if (oldDeferred.length) {
    sourceDate = sourceDate || beijingDateKeyFromIso(oldDeferred[0].deferredAt || oldDeferred[0].createdAt || oldDeferred[0].at);
    items.push({ type: 'deferred_speaking', stage: 'transfer', label: `${oldDeferred.length} deferred speaking item(s)`, date: sourceDate });
  }

  return {
    hasCarryover: items.length > 0 && !dismissed,
    rawCount: items.length,
    dismissed,
    sourceDate,
    primaryStage,
    items
  };
}

/**
 * #014: Render cross-day carryover banner DOM element.
 */
export function createCarryoverBanner(state, { todayKey, onResume, onDismiss } = {}) {
  if (typeof document === 'undefined') return null;
  const info = computeCarryoverSummary(state, todayKey);
  if (!info.hasCarryover) return null;

  const box = document.createElement('section');
  box.className = 'panel p0-carryover-banner';

  const eyebrow = document.createElement('div');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = `CARRYOVER (${info.sourceDate || 'Yesterday'})`;

  const text = document.createElement('p');
  text.className = 'subtle';
  text.textContent = `Unfinished from last session: ${info.items.map(x => x.label).join(', ')}. Clear these before starting new tasks.`;

  const actions = document.createElement('div');
  actions.className = 'row wrap';

  const resumeBtn = document.createElement('button');
  resumeBtn.type = 'button';
  resumeBtn.className = 'btn primary small-btn';
  resumeBtn.textContent = 'Resume Carryover';
  resumeBtn.addEventListener('click', () => {
    if (typeof onResume === 'function') onResume(info);
  });

  const dismissBtn = document.createElement('button');
  dismissBtn.type = 'button';
  dismissBtn.className = 'btn ghost small-btn';
  dismissBtn.textContent = 'Dismiss for Today';
  dismissBtn.addEventListener('click', () => {
    if (typeof onDismiss === 'function') onDismiss(todayKey || beijingDateKeyFromIso(new Date()));
  });

  actions.append(resumeBtn, dismissBtn);
  box.append(eyebrow, text, actions);
  return box;
}

/**
 * #011 + #013: Render 7-Track Dual-Channel Bridge Panel + Stream A Queue Tray on Home.
 */
export function createDualChannelBridgePanel(state, { onImportJson, onCopyStreamA, onExportStreamA, onClearStreamA } = {}) {
  if (typeof document === 'undefined') return null;
  const summary = summarizeDualChannelTracks(state);
  const streamA = getStreamAQueue(state);

  const box = document.createElement('section');
  box.className = 'panel p0-bridge-panel';

  const head = document.createElement('div');
  head.className = 'p0-bridge-head';
  const left = document.createElement('div');
  const eyebrow = document.createElement('div');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = '7-TRACK DUAL-CHANNEL BRIDGE';
  const title = document.createElement('h3');
  title.textContent = summary.totalItems > 0
    ? `${summary.totalItems} items synced (${summary.totalPaperExposures} paper exposures)`
    : 'Paper + Web Two-Way Reinforcement';
  left.append(eyebrow, title);

  const guardTag = document.createElement('span');
  guardTag.className = 'p0-bridge-guard';
  guardTag.textContent = 'Non-Suppressive';
  head.append(left, guardTag);
  box.append(head);

  const trackGrid = document.createElement('div');
  trackGrid.className = 'p0-bridge-tracks';
  for (const t of summary.tracks) {
    const pill = document.createElement('div');
    pill.className = t.count > 0 ? 'p0-bridge-track-pill is-active' : 'p0-bridge-track-pill';
    pill.textContent = `${t.icon} ${t.label} ${t.count}`;
    if (t.paperExposures > 0) pill.title = `${t.paperExposures} paper exposure(s)`;
    trackGrid.append(pill);
  }
  box.append(trackGrid);

  // Stream A Queue Tray (#013)
  const tray = document.createElement('div');
  tray.className = 'p0-stream-a-tray';
  const trayTitle = document.createElement('div');
  trayTitle.className = 'tiny';
  trayTitle.textContent = streamA.length
    ? `📌 Tonight's Stream A Queue (${streamA.length} item${streamA.length === 1 ? '' : 's'}, bundled in Battle Report): ${streamA.slice(0, 6).map(x => x.term).join(' · ')}${streamA.length > 6 ? ' …' : ''}`
    : '📌 Tonight\'s Stream A queue is empty. Tap "Send to Stream A" on any Vocab, Practice, or Spelling card to add items.';
  tray.append(trayTitle);

  const actions = document.createElement('div');
  actions.className = 'row wrap';

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = '.json,application/json';
  fileInput.style.display = 'none';
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      if (typeof onImportJson === 'function') onImportJson(parsed);
    } catch (err) {
      if (typeof onImportJson === 'function') onImportJson({ __parseError: err?.message || 'Failed to parse JSON' });
    } finally {
      fileInput.value = '';
    }
  });

  const importBtn = document.createElement('button');
  importBtn.type = 'button';
  importBtn.className = 'btn secondary small-btn';
  importBtn.textContent = 'Import Sync JSON';
  importBtn.addEventListener('click', () => fileInput.click());
  actions.append(importBtn, fileInput);

  if (streamA.length > 0) {
    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn primary small-btn';
    copyBtn.textContent = 'Copy Stream A List';
    copyBtn.addEventListener('click', () => {
      if (typeof onCopyStreamA === 'function') onCopyStreamA(streamA);
    });

    const exportBtn = document.createElement('button');
    exportBtn.type = 'button';
    exportBtn.className = 'btn ghost small-btn';
    exportBtn.textContent = 'Export JSON';
    exportBtn.addEventListener('click', () => {
      if (typeof onExportStreamA === 'function') onExportStreamA(streamA);
    });

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn ghost small-btn';
    clearBtn.textContent = 'Clear Queue';
    clearBtn.addEventListener('click', () => {
      if (typeof onClearStreamA === 'function') onClearStreamA();
    });

    actions.append(copyBtn, exportBtn, clearBtn);
  }

  tray.append(actions);
  box.append(tray);

  const items = Array.isArray(state?.dualChannelBridge?.items) ? state.dualChannelBridge.items : [];
  if (items.length > 0) {
    const details = document.createElement('details');
    details.className = 'p0-bridge-details';
    const sum = document.createElement('summary');
    sum.textContent = `View all ${items.length} synced items`;
    details.append(sum);
    const list = document.createElement('ul');
    list.className = 'p0-bridge-list';
    for (const row of items.slice(0, 30)) {
      const li = document.createElement('li');
      const pair = row.wrong_form && row.right_form ? `${row.wrong_form} → ${row.right_form}` : (row.right_form || row.title || row.id);
      const exp = Math.max(0, Number(row.paper_exposures) || 0);
      li.textContent = `${pair}${exp > 0 ? ` (Paper ×${exp})` : ''}`;
      list.append(li);
    }
    details.append(list);
    box.append(details);
  }

  return box;
}
