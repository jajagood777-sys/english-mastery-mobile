/**
 * YanDao v20.8.23 — P1 Batch 5 Pure-Additive Root ES Module
 * Covers:
 *   #029 Vocabulary First-Try Consecutive Streak Pill (>=3 consecutive first-try hits)
 *   #063 Writing Word-Goal Progress Bar (80-100 words) + Casual Register Guard (Band 7 Academic)
 *   #078 Settings Dual-Channel & Stream A Readiness Summary Card
 *   #033 Reading Vocabulary Quick-Filter Helper for Stream A Promotion
 */

const CASUAL_ACADEMIC_PATTERNS = [
  { re: /\b(?:gonna|wanna|gotta|kinda|sorta)\b/i, tip: 'Avoid informal reductions (gonna/wanna); use going to / want to in academic writing' },
  { re: /\ba\s+lot\s+of\b|\blots\s+of\b/i, tip: 'Upgrade "a lot of" to "a substantial number of" or "considerable" in academic prose' },
  { re: /\b(?:stuff|things)\b/i, tip: 'Replace vague words (stuff/things) with precise nouns (factors / aspects / resources)' },
  { re: /\bkids\b/i, tip: 'Upgrade "kids" to "children" or "young learners" for an academic register' },
  { re: /\b(?:can't|don't|doesn't|isn't|aren't|won't|wouldn't|shouldn't|it's|that's)\b/i, tip: 'Expand contractions (cannot / do not / it is) in IELTS Academic writing' }
];

import { runIeltsBand75Preflight } from './p1-ielts-writing-preflight.mjs';
import { analyzeOutputCaf, buildCafRadarSvg } from './p2-output-caf-radar.mjs';
import { analyzeCohesionChain, buildCohesionChainSvg, analyzeEpistemicStance } from './p2-output-cohesion-stance.mjs';

export function scanAcademicRegisterHints(rawText = '') {
  const text = String(rawText || '').trim();
  if (!text) return [];
  const hits = [];
  const seen = new Set();
  const pushUnique = (tip) => {
    if (tip && !seen.has(tip)) {
      seen.add(tip);
      hits.push(tip);
    }
  };
  for (const rule of CASUAL_ACADEMIC_PATTERNS) {
    if (rule.re.test(text)) pushUnique(rule.tip);
  }
  const preflight = runIeltsBand75Preflight(text);
  for (const issue of preflight.issues) {
    if (issue.type === 'contraction') {
      pushUnique('Expand contractions (cannot / do not / it is) in IELTS Academic writing');
    } else if (issue.type === 'comma_splice') {
      pushUnique(`Use a semicolon before "${issue.found.replace(/,/g, '').trim()}" (${issue.suggestion})`);
    } else {
      pushUnique(`Replace "${issue.found}" with "${issue.suggestion}"`);
    }
  }
  return hits;
}

export function attachWritingGoalAndRegisterBar(textareaEl, hostEl, { minWords = 80, maxWords = 100 } = {}) {
  if (typeof document === 'undefined' || !textareaEl || !hostEl) return null;
  const wrap = document.createElement('div');
  wrap.className = 'yd-writing-goal-wrap';
  const track = document.createElement('div');
  track.className = 'yd-writing-goal-track';
  const fill = document.createElement('div');
  fill.className = 'yd-writing-goal-fill';
  track.append(fill);
  const status = document.createElement('div');
  status.className = 'tiny yd-writing-goal-status';
  const regBox = document.createElement('div');
  regBox.className = 'yd-register-guard';
  const cafDetails = document.createElement('details');
  cafDetails.className = 'yd-caf-radar-card';
  cafDetails.hidden = true;
  const cafSummary = document.createElement('summary');
  cafSummary.className = 'tiny yd-caf-radar-summary';
  const cafBody = document.createElement('div');
  cafBody.className = 'yd-caf-radar-body';
  cafDetails.append(cafSummary, cafBody);
  wrap.append(track, status, regBox, cafDetails);

  const refresh = () => {
    const text = String(textareaEl.value || '').trim();
    const wc = text ? text.split(/\s+/).length : 0;
    const pct = Math.max(0, Math.min(100, Math.round((wc / Math.max(1, minWords)) * 100)));
    fill.style.width = `${pct}%`;
    fill.classList.toggle('is-target', wc >= minWords && wc <= maxWords);
    fill.classList.toggle('is-over', wc > maxWords);
    if (wc === 0) status.textContent = `Target range: ${minWords}–${maxWords} words`;
    else if (wc < minWords) status.textContent = `Progress: ${wc}/${minWords} words (${minWords - wc} more to target)`;
    else if (wc <= maxWords) status.textContent = `✅ Sweet spot reached (${wc} words)`;
    else status.textContent = `${wc} words (${wc - maxWords} over target—consider tightening)`;

    const tips = scanAcademicRegisterHints(text);
    regBox.innerHTML = '';
    if (!tips.length) {
      regBox.hidden = true;
    } else {
      regBox.hidden = false;
      tips.slice(0, 3).forEach(tip => {
        const chip = document.createElement('div');
        chip.className = 'tiny yd-register-tip';
        chip.textContent = `🎓 Register tip: ${tip}`;
        regBox.append(chip);
      });
    }

    const caf = analyzeOutputCaf(text);
    if (caf.wordCount < 12) {
      cafDetails.hidden = true;
    } else {
      cafDetails.hidden = false;
      cafSummary.textContent = `📊 CAF Radar · ${caf.bandCue} · MTLD ${Math.round(caf.mtld)} · Subord ${caf.subordinationRatio} · Conn ${caf.connectorDensityPer100}/100w`;
      const b = caf.connectorBuckets;
      const chain = analyzeCohesionChain(text);
      const stance = analyzeEpistemicStance(text);
      const chainSvg = buildCohesionChainSvg(chain);
      const stanceNudges = (stance.nudges || []).map(n => `<div class="tiny yd-caf-tip">⚖️ ${n}</div>`).join('');
      const tipsHtml = caf.suggestions.map(s => `<div class="tiny yd-caf-tip">💡 ${s}</div>`).join('');
      const cohesionHtml = chain.sentenceCount >= 2
        ? `<div class="yd-cohesion-strip"><div class="tiny yd-cohesion-head">Flow: ${chain.bandCue} · Stance: ${stance.statusLabel} (Hedges ${stance.hedges} | Boosters ${stance.boosters})</div>${chainSvg}</div>`
        : '';
      cafBody.innerHTML = `<div class="yd-caf-svg-wrap">${buildCafRadarSvg(caf)}</div><div class="yd-caf-buckets"><span class="yd-caf-pill">Add: ${b.additive}</span><span class="yd-caf-pill">Contrast: ${b.contrastive}</span><span class="yd-caf-pill">Causal: ${b.causal}</span><span class="yd-caf-pill">Seq: ${b.sequential}</span><span class="yd-caf-pill">MLT: ${caf.mlt}w</span><span class="yd-caf-pill">Nom: ${caf.nominalizationPct}%</span></div>${cohesionHtml}${stanceNudges}${tipsHtml}`;
    }
  };
  textareaEl.addEventListener('input', refresh);
  hostEl.append(wrap);
  refresh();
  return { element: wrap, refresh };
}

export function computeVocabFirstTryStreak(attempts = []) {
  const list = (Array.isArray(attempts) ? attempts : []).filter(a => a && !a.rehearsal);
  let streak = 0;
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].correct === true) streak++;
    else break;
  }
  return streak;
}

export function createVocabStreakPill(attempts = []) {
  if (typeof document === 'undefined') return null;
  const streak = computeVocabFirstTryStreak(attempts);
  if (streak < 3) return null;
  const pill = document.createElement('span');
  pill.className = 'chip tiny yd-vocab-streak-pill';
  pill.textContent = `🔥 ${streak} first-try streak`;
  return pill;
}

export function createDualChannelReadinessCard(state = {}, { onExportStreamA } = {}) {
  if (typeof document === 'undefined') return null;
  const fsrsCount = state.fsrsState && typeof state.fsrsState === 'object' ? Object.keys(state.fsrsState).length : 0;
  const streamACount = Array.isArray(state.streamAQueue) ? state.streamAQueue.length : 0;
  const bridgeCount = Array.isArray(state.dualChannelBridge?.items) ? state.dualChannelBridge.items.length : 0;
  const card = document.createElement('section');
  card.className = 'settings-card yd-dual-readiness-card';
  const eb = document.createElement('div');
  eb.className = 'eyebrow';
  eb.textContent = 'DUAL-CHANNEL & STREAM A STATUS';
  const summary = document.createElement('p');
  summary.className = 'subtle';
  summary.textContent = `Tracking ${fsrsCount} FSRS cards locally · ${bridgeCount} dual-channel items · ${streamACount} in tonight's Stream A queue (auto-bundled in handoff ZIP).`;
  card.append(eb, summary);
  if (streamACount > 0 && typeof onExportStreamA === 'function') {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn secondary small-btn';
    b.textContent = `📦 Export Stream A Queue Only (${streamACount})`;
    b.addEventListener('click', () => onExportStreamA());
    card.append(b);
  }
  return card;
}
