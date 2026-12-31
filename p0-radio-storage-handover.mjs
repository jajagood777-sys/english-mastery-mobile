/**
 * P0 Batch 3 Radio, Handover & Storage Module (v20.8.6)
 * Pure-additive root ES module covering:
 * - #051: Dedicated pron_rescue Radio channel descriptor
 * - #052: Real retrievalPauseMs (3s+) countdown bar between radio tracks
 * - #071: Pre-export handover completeness checklist (report, pack, Stream A, self-check, recordings)
 * - #081: IndexedDB storage quota visualizer + 14-day old audio pruner
 */

export const PRON_RESCUE_CHANNEL = Object.freeze({
  id: 'pron_rescue',
  label: '🗣️ Pronunciation Rescue'
});

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * #052: Resolve effective retrieval pause duration in milliseconds.
 */
export function resolveRetrievalPauseMs(track, { shadowEnabled = false, fallbackMs = 0 } = {}) {
  const explicit = Number(track?.retrievalPauseMs || 0);
  if (explicit >= 1000) return Math.min(8000, Math.round(explicit));
  if (track?.kind === 'pron_rescue') return 3000;
  if (shadowEnabled && fallbackMs > 0) return Math.min(8000, Math.round(fallbackMs));
  return 0;
}

let activePauseInterval = null;

export function clearRetrievalPauseCountdown() {
  if (activePauseInterval) {
    clearInterval(activePauseInterval);
    activePauseInterval = null;
  }
  if (typeof document !== 'undefined') {
    const host = document.getElementById('p0-radio-pause-host');
    if (host) {
      host.hidden = true;
      host.innerHTML = '';
    }
  }
}

/**
 * #052: Render & animate a live countdown bar inside #p0-radio-pause-host during retrieval pause.
 */
export function startRetrievalPauseCountdown(durationMs) {
  clearRetrievalPauseCountdown();
  const total = Math.max(0, Number(durationMs) || 0);
  if (total < 500 || typeof document === 'undefined') return;
  const host = document.getElementById('p0-radio-pause-host');
  if (!host) return;

  host.hidden = false;
  host.innerHTML = '';
  const label = document.createElement('div');
  label.className = 'p0-pause-label tiny';
  const trackEl = document.createElement('div');
  trackEl.className = 'p0-pause-track';
  const fill = document.createElement('div');
  fill.className = 'p0-pause-fill';
  fill.style.width = '100%';
  trackEl.append(fill);
  host.append(label, trackEl);

  const startedAt = Date.now();
  const update = () => {
    if (!host.isConnected) {
      clearRetrievalPauseCountdown();
      return;
    }
    const elapsed = Date.now() - startedAt;
    const left = Math.max(0, total - elapsed);
    const pct = Math.max(0, Math.min(100, (left / total) * 100));
    label.textContent = `⏳ Active recall pause · ${(left / 1000).toFixed(1)}s left (speak aloud before the next track)`;
    fill.style.width = `${pct.toFixed(1)}%`;
    if (left <= 0) {
      clearRetrievalPauseCountdown();
    }
  };
  update();
  activePauseInterval = setInterval(update, 100);
}

/**
 * #071: Compute pre-export handover completeness checklist.
 */
export function buildHandoverChecklist({ report, data, expectedRecordingIds = [], availableRecordingCount = null } = {}) {
  const items = [];
  const hasReport = Boolean(report && (report.report_id || report.session_id));
  items.push({
    id: 'report',
    label: 'Battle Report',
    ok: hasReport,
    severity: hasReport ? 'ok' : 'warn',
    detail: hasReport ? `Ready (${report.total_rated_attempts || 0} rated attempts)` : 'No battle report generated yet'
  });

  const hasPack = Boolean(data?.dailyPack && (data.dailyPack.packId || data.dailyPack.title));
  items.push({
    id: 'pack',
    label: 'Source Study Pack',
    ok: hasPack,
    severity: hasPack ? 'ok' : 'info',
    detail: hasPack ? `${data.dailyPack.title || data.dailyPack.packId}` : 'No linked study pack (exporting report only)'
  });

  const streamACount = Array.isArray(data?.streamAQueue) ? data.streamAQueue.filter(x => x && x.term).length : 0;
  items.push({
    id: 'stream_a',
    label: 'Stream A Queue',
    ok: true,
    severity: streamACount > 0 ? 'ok' : 'info',
    detail: streamACount > 0 ? `${streamACount} items auto-merged into review queue` : 'Queue is currently empty'
  });

  const selfCheckCount = data?.deferredSpeakingChecks && typeof data.deferredSpeakingChecks === 'object'
    ? Object.keys(data.deferredSpeakingChecks).length
    : 0;
  items.push({
    id: 'self_check',
    label: 'Speaking Self-Check',
    ok: true,
    severity: selfCheckCount > 0 ? 'ok' : 'info',
    detail: selfCheckCount > 0 ? `${selfCheckCount} self-checks recorded` : 'No speaking self-checks this session'
  });

  const expCount = Array.isArray(expectedRecordingIds) ? expectedRecordingIds.length : 0;
  const avail = availableRecordingCount === null ? expCount : Math.max(0, Number(availableRecordingCount) || 0);
  const recOk = expCount === 0 || avail >= expCount;
  items.push({
    id: 'recordings',
    label: 'Local Voice Recordings',
    ok: recOk,
    severity: recOk ? 'ok' : 'warn',
    detail: expCount === 0
      ? 'No recordings linked to this report'
      : recOk
        ? `${avail}/${expCount} recordings verified & readable`
        : `Only ${avail}/${expCount} readable (some recordings missing; remaining materials can still be exported)`
  });

  const allReady = items.every(i => i.ok);
  return {
    allReady,
    items,
    summaryText: allReady ? '✅ All handover materials ready — tap to download ZIP' : '⚠️ Some items need attention (export still available)'
  };
}

/**
 * #071: Render pre-export handover completeness checklist card.
 */
export function createHandoverChecklistPanel({ report, data, expectedRecordingIds = [], listRecordingsFn = null } = {}) {
  if (typeof document === 'undefined') return null;
  const box = document.createElement('div');
  box.className = 'p0-handover-checklist';

  const renderInto = (availCount) => {
    const check = buildHandoverChecklist({ report, data, expectedRecordingIds, availableRecordingCount: availCount });
    box.innerHTML = '';
    const head = document.createElement('div');
    head.className = check.allReady ? 'p0-check-head is-ok' : 'p0-check-head is-warn';
    head.textContent = `Pre-Handover Check · ${check.summaryText}`;
    box.append(head);

    const ul = document.createElement('ul');
    ul.className = 'p0-check-list';
    for (const row of check.items) {
      const li = document.createElement('li');
      li.className = `p0-check-item is-${row.severity}`;
      const icon = row.severity === 'ok' ? '✓' : row.severity === 'warn' ? '!' : '·';
      li.textContent = `${icon} ${row.label}: ${row.detail}`;
      ul.append(li);
    }
    box.append(ul);
  };

  renderInto(expectedRecordingIds.length ? null : 0);

  if (expectedRecordingIds.length > 0 && typeof listRecordingsFn === 'function') {
    const idSet = new Set(expectedRecordingIds);
    listRecordingsFn().then(rows => {
      if (!box.isConnected) return;
      const found = (rows || []).filter(r => r && idSet.has(r.id)).length;
      renderInto(found);
    }).catch(() => {});
  }

  return box;
}

/**
 * #081: Format bytes cleanly for mobile display.
 */
export function formatBytesCompact(bytes) {
  const b = Math.max(0, Number(bytes) || 0);
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

/**
 * #081: Find recordings strictly older than maxAgeDays (default 14 days).
 */
export function findPrunableRecordings(rows, { maxAgeDays = 14, nowMs = Date.now() } = {}) {
  const cutoff = nowMs - Math.max(1, Number(maxAgeDays) || 14) * DAY_MS;
  const list = Array.isArray(rows) ? rows : [];
  const prunable = [];
  let prunableBytes = 0;
  let totalBytes = 0;

  for (const row of list) {
    if (!row || !row.id) continue;
    const size = Math.max(0, Number(row.sizeBytes || row.blob?.size || 0));
    totalBytes += size;
    const ts = Date.parse(row.createdAt || row.updatedAt || '');
    if (!Number.isNaN(ts) && ts < cutoff) {
      prunable.push(row);
      prunableBytes += size;
    }
  }
  return {
    totalCount: list.length,
    totalBytes,
    prunable,
    prunableCount: prunable.length,
    prunableBytes
  };
}

/**
 * #081: Prune recordings older than maxAgeDays via deleteRecordingFn.
 */
export async function pruneOldRecordings({ listRecordingsFn, deleteRecordingFn, maxAgeDays = 14, nowMs = Date.now() } = {}) {
  if (typeof listRecordingsFn !== 'function' || typeof deleteRecordingFn !== 'function') {
    return { deletedCount: 0, freedBytes: 0 };
  }
  const rows = await listRecordingsFn();
  const scan = findPrunableRecordings(rows, { maxAgeDays, nowMs });
  let deletedCount = 0;
  let freedBytes = 0;
  for (const row of scan.prunable) {
    try {
      await deleteRecordingFn(row.id);
      deletedCount += 1;
      freedBytes += Math.max(0, Number(row.sizeBytes || row.blob?.size || 0));
    } catch {
      // Skip individual delete failure without aborting remaining items
    }
  }
  return { deletedCount, freedBytes };
}

/**
 * #081: Render IndexedDB Storage Quota Visualizer + 14-Day Old Audio Pruner panel for Settings.
 */
export function createStorageQuotaPanel({ listRecordingsFn, deleteRecordingFn, onPruned } = {}) {
  if (typeof document === 'undefined') return null;
  const box = document.createElement('section');
  box.className = 'panel p0-storage-panel';

  const eyebrow = document.createElement('div');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = 'LOCAL STORAGE HEALTH · INDEXEDDB QUOTA & AUDIO PRUNER';
  const title = document.createElement('h2');
  title.textContent = 'Recording Storage & 14-Day Pruner';
  const quotaText = document.createElement('p');
  quotaText.className = 'subtle';
  quotaText.textContent = 'Checking local storage quota and recording usage…';

  const barTrack = document.createElement('div');
  barTrack.className = 'p0-quota-track';
  const barFill = document.createElement('div');
  barFill.className = 'p0-quota-fill';
  barFill.style.width = '0%';
  barTrack.append(barFill);

  const recInfo = document.createElement('p');
  recInfo.className = 'tiny';
  recInfo.textContent = '';

  const actions = document.createElement('div');
  actions.className = 'row wrap';

  const pruneBtn = document.createElement('button');
  pruneBtn.type = 'button';
  pruneBtn.className = 'btn secondary small-btn';
  pruneBtn.textContent = '🧹 Prune Recordings Older Than 14 Days';
  pruneBtn.disabled = true;

  const refresh = async () => {
    try {
      if (navigator?.storage?.estimate) {
        const est = await navigator.storage.estimate();
        const usage = Number(est.usage || 0);
        const quota = Number(est.quota || 0);
        const pct = quota > 0 ? Math.min(100, (usage / quota) * 100) : 0;
        quotaText.textContent = quota > 0
          ? `Used ${formatBytesCompact(usage)} / ${formatBytesCompact(quota)} (${pct.toFixed(1)}%)${pct >= 80 ? ' · Cleanup recommended' : ' · Plenty of space'}`
          : `Used ${formatBytesCompact(usage)} (total quota not exposed by browser)`;
        barFill.style.width = `${Math.max(2, pct).toFixed(1)}%`;
        barFill.classList.toggle('is-warn', pct >= 70 && pct < 85);
        barFill.classList.toggle('is-danger', pct >= 85);
      } else {
        quotaText.textContent = 'Storage Estimate API not supported; showing local recording count only.';
      }
    } catch {
      quotaText.textContent = 'Unable to read browser quota; recording count and cleanup remain available.';
    }

    if (typeof listRecordingsFn === 'function') {
      try {
        const rows = await listRecordingsFn();
        const scan = findPrunableRecordings(rows, { maxAgeDays: 14 });
        recInfo.textContent = `${scan.totalCount} local recordings (~${formatBytesCompact(scan.totalBytes)}) · Prunable (>14 days): ${scan.prunableCount} (~${formatBytesCompact(scan.prunableBytes)}). Only old audio is removed; battle reports and study logs stay intact.`;
        pruneBtn.disabled = scan.prunableCount === 0;
        pruneBtn.textContent = scan.prunableCount > 0
          ? `🧹 Prune ${scan.prunableCount} Old Recordings (Free ${formatBytesCompact(scan.prunableBytes)})`
          : '✓ No recordings older than 14 days';
      } catch {
        recInfo.textContent = 'Unable to read local recordings list right now.';
      }
    }
  };

  pruneBtn.addEventListener('click', async () => {
    pruneBtn.disabled = true;
    pruneBtn.textContent = 'Pruning…';
    const res = await pruneOldRecordings({ listRecordingsFn, deleteRecordingFn, maxAgeDays: 14 });
    if (typeof onPruned === 'function') onPruned(res);
    await refresh();
  });

  actions.append(pruneBtn);
  box.append(eyebrow, title, quotaText, barTrack, recInfo, actions);
  refresh();
  return box;
}
