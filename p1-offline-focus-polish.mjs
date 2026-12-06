/**
 * YanDao v20.8.21 — P1 Batch 9 Pure-Additive Root ES Module
 * Covers:
 *   #094 Offline Continuity Status Strip (calm offline badge when navigator.onLine === false)
 *   #043 Reading Vocabulary Quick-Stats + 1-Tap Promote N/Untested to Stream A
 *   #088 Reports Archive Lifetime Milestone Strip (real totals from local reports)
 */

export function createOfflineStatusStrip(isOnline = (typeof navigator === 'undefined' ? true : navigator.onLine !== false)) {
  if (typeof document === 'undefined' || isOnline) return null;
  const bar = document.createElement('div');
  bar.className = 'tiny yd-offline-strip';
  bar.textContent = '📴 当前处于离线状态 · 本机学习进度、离线语音与交接包导出均正常工作';
  return bar;
}

export function summarizeReadingVocabByStatus(words = []) {
  const list = Array.isArray(words) ? words.filter(Boolean) : [];
  let nCount = 0;
  let vCount = 0;
  let untestedCount = 0;
  for (const w of list) {
    const st = String(w.status || 'UNTESTED').toUpperCase();
    if (st === 'N') nCount++;
    else if (st === 'V') vCount++;
    else if (st === 'UNTESTED') untestedCount++;
  }
  return { total: list.length, nCount, vCount, untestedCount };
}

export function createReadingVocabQuickBar(words = [], { onSendToStreamA } = {}) {
  if (typeof document === 'undefined') return null;
  const s = summarizeReadingVocabByStatus(words);
  if (!s.total) return null;
  const bar = document.createElement('div');
  bar.className = 'yd-reading-vocab-quickbar';
  const info = document.createElement('span');
  info.className = 'tiny';
  info.textContent = `生词统计：共 ${s.total} 词 · 不会(N) ${s.nCount} · 模糊(V) ${s.vCount} · 未测 ${s.untestedCount}`;
  bar.append(info);
  const candidates = (Array.isArray(words) ? words : []).filter(w => {
    const st = String(w?.status || 'UNTESTED').toUpperCase();
    return st === 'N' || st === 'V' || st === 'UNTESTED';
  });
  if (candidates.length > 0 && typeof onSendToStreamA === 'function') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn secondary small-btn';
    b.textContent = `📮 将 ${Math.min(12, candidates.length)} 个未稳生词送今晚 Stream A`;
    b.addEventListener('click', () => onSendToStreamA(candidates.slice(0, 12)));
    bar.append(b);
  }
  return bar;
}

export function summarizeReportsArchive(reports = []) {
  const list = Array.isArray(reports) ? reports.filter(Boolean) : [];
  const count = list.length;
  const totalMinutes = Math.round(list.reduce((acc, r) => acc + Math.max(0, Number(r.active_seconds) || 0), 0) / 60);
  const totalRated = list.reduce((acc, r) => acc + Math.max(0, Number(r.total_rated_attempts) || 0), 0);
  return { count, totalMinutes, totalRated };
}

export function createReportsMilestoneStrip(reports = []) {
  if (typeof document === 'undefined') return null;
  const s = summarizeReportsArchive(reports);
  if (!s.count) return null;
  const bar = document.createElement('div');
  bar.className = 'tiny yd-reports-milestone-strip';
  bar.textContent = `📜 本机累计归档 ${s.count} 份战报 · 有效修炼 ${s.totalMinutes} 分钟 · 评级作答 ${s.totalRated} 次`;
  return bar;
}
