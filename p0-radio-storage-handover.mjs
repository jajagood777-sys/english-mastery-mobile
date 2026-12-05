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
  label: '🗣️ 石化纠音急救'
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
    const elapsed = Date.now() - startedAt;
    const left = Math.max(0, total - elapsed);
    const pct = Math.max(0, Math.min(100, (left / total) * 100));
    label.textContent = `⏳ 主动回忆停顿中 · 还剩 ${(left / 1000).toFixed(1)}s（先自己开口再听下一条）`;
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
    label: '修炼战报',
    ok: hasReport,
    severity: hasReport ? 'ok' : 'warn',
    detail: hasReport ? `已就绪（${report.total_rated_attempts || 0} 条评级作答）` : '尚未生成本次战报'
  });

  const hasPack = Boolean(data?.dailyPack && (data.dailyPack.packId || data.dailyPack.title));
  items.push({
    id: 'pack',
    label: '原始学习包',
    ok: hasPack,
    severity: hasPack ? 'ok' : 'info',
    detail: hasPack ? `${data.dailyPack.title || data.dailyPack.packId}` : '当前无绑定学习包（仅导出战报）'
  });

  const streamACount = Array.isArray(data?.streamAQueue) ? data.streamAQueue.filter(x => x && x.term).length : 0;
  items.push({
    id: 'stream_a',
    label: 'Stream A 队列',
    ok: true,
    severity: streamACount > 0 ? 'ok' : 'info',
    detail: streamACount > 0 ? `已自动并入 ${streamACount} 项待背清单` : '当前队列为空'
  });

  const selfCheckCount = data?.deferredSpeakingChecks && typeof data.deferredSpeakingChecks === 'object'
    ? Object.keys(data.deferredSpeakingChecks).length
    : 0;
  items.push({
    id: 'self_check',
    label: '口语录后自检',
    ok: true,
    severity: selfCheckCount > 0 ? 'ok' : 'info',
    detail: selfCheckCount > 0 ? `已记录 ${selfCheckCount} 题自检结果` : '本轮暂无口语自检'
  });

  const expCount = Array.isArray(expectedRecordingIds) ? expectedRecordingIds.length : 0;
  const avail = availableRecordingCount === null ? expCount : Math.max(0, Number(availableRecordingCount) || 0);
  const recOk = expCount === 0 || avail >= expCount;
  items.push({
    id: 'recordings',
    label: '本机口语录音',
    ok: recOk,
    severity: recOk ? 'ok' : 'warn',
    detail: expCount === 0
      ? '本份战报无关联录音'
      : recOk
        ? `${avail}/${expCount} 条录音完整可读`
        : `仅可读 ${avail}/${expCount} 条（有录音缺失，其余材料仍可导出）`
  });

  const allReady = items.every(i => i.ok);
  return {
    allReady,
    items,
    summaryText: allReady ? '✅ 交接材料齐全，可一键下载 ZIP' : '⚠️ 部分材料需留意（仍可正常导出）'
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
    head.textContent = `交接前自检 · ${check.summaryText}`;
    box.append(head);

    const ul = document.createElement('ul');
    ul.className = 'p0-check-list';
    for (const row of check.items) {
      const li = document.createElement('li');
      li.className = `p0-check-item is-${row.severity}`;
      const icon = row.severity === 'ok' ? '✓' : row.severity === 'warn' ? '!' : '·';
      li.textContent = `${icon} ${row.label}：${row.detail}`;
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
  eyebrow.textContent = '本机存储健康度 · INDEXEDDB QUOTA & AUDIO PRUNER';
  const title = document.createElement('h2');
  title.textContent = '录音容量与 14 天清理';
  const quotaText = document.createElement('p');
  quotaText.className = 'subtle';
  quotaText.textContent = '正在读取本机存储配额与录音占用…';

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
  pruneBtn.textContent = '🧹 清理 14 天前旧录音';
  pruneBtn.disabled = true;

  const refresh = async () => {
    try {
      if (navigator?.storage?.estimate) {
        const est = await navigator.storage.estimate();
        const usage = Number(est.usage || 0);
        const quota = Number(est.quota || 0);
        const pct = quota > 0 ? Math.min(100, (usage / quota) * 100) : 0;
        quotaText.textContent = quota > 0
          ? `已用 ${formatBytesCompact(usage)} / 总配额 ${formatBytesCompact(quota)}（${pct.toFixed(1)}%）${pct >= 80 ? ' · 建议清理旧录音' : ' · 空间充裕'}`
          : `已用 ${formatBytesCompact(usage)}（当前浏览器未公开总配额）`;
        barFill.style.width = `${Math.max(2, pct).toFixed(1)}%`;
        barFill.classList.toggle('is-warn', pct >= 70 && pct < 85);
        barFill.classList.toggle('is-danger', pct >= 85);
      } else {
        quotaText.textContent = '当前浏览器不支持 Storage Estimate，仅统计本机录音数量。';
      }
    } catch {
      quotaText.textContent = '无法读取浏览器总配额，仍可统计并清理旧录音。';
    }

    if (typeof listRecordingsFn === 'function') {
      try {
        const rows = await listRecordingsFn();
        const scan = findPrunableRecordings(rows, { maxAgeDays: 14 });
        recInfo.textContent = `本机录音共 ${scan.totalCount} 条（约 ${formatBytesCompact(scan.totalBytes)}） · 超过 14 天可清理：${scan.prunableCount} 条（约 ${formatBytesCompact(scan.prunableBytes)}）。仅删除旧音频，不影响战报与学习记录。`;
        pruneBtn.disabled = scan.prunableCount === 0;
        pruneBtn.textContent = scan.prunableCount > 0
          ? `🧹 清理 ${scan.prunableCount} 条 14 天前旧录音（释放 ${formatBytesCompact(scan.prunableBytes)}）`
          : '✓ 暂无 14 天前旧录音';
      } catch {
        recInfo.textContent = '录音列表暂时无法读取。';
      }
    }
  };

  pruneBtn.addEventListener('click', async () => {
    pruneBtn.disabled = true;
    pruneBtn.textContent = '清理中…';
    const res = await pruneOldRecordings({ listRecordingsFn, deleteRecordingFn, maxAgeDays: 14 });
    if (typeof onPruned === 'function') onPruned(res);
    await refresh();
  });

  actions.append(pruneBtn);
  box.append(eyebrow, title, quotaText, barTrack, recInfo, actions);
  refresh();
  return box;
}
