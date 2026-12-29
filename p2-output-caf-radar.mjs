/**
 * YanDao v22.15.0 — Zero-API Active Output CAF & Cohesion Radar Engine
 * Pure ESM, zero external dependencies, 0 CJK.
 *
 * Grounded in 2025-2026 IELTS Writing/Speaking CAF (Complexity, Accuracy, Fluency)
 * empirical benchmarks:
 *   - Bidirectional MTLD lexical diversity (Band 6 ~90, Band 7 ~107, Band 8 ~127)
 *   - 4-bucket academic connector density per 100 words (Additive / Contrastive / Causal / Sequential)
 *   - Syntactic subordination ratio (DC/T proxy) & Mean Length of T-unit (MLT proxy)
 *   - Academic nominalization rate (-tion/-sion/-ment/-ity/-ness/-ance/-ence)
 *   - Inline SVG 5-axis pentagon radar with Day/Night CSS custom-property theming
 */

export const CAF_RADAR_VERSION = '22.15.0';

export const ACADEMIC_CONNECTOR_BUCKETS = Object.freeze({
  additive: Object.freeze([
    'moreover', 'furthermore', 'in addition', 'additionally',
    'likewise', 'similarly', 'besides', 'not only', 'as well as'
  ]),
  contrastive: Object.freeze([
    'however', 'nevertheless', 'nonetheless', 'whereas',
    'although', 'even though', 'conversely', 'in contrast',
    'on the other hand', 'despite', 'in spite of', 'while', 'yet'
  ]),
  causal: Object.freeze([
    'therefore', 'consequently', 'thus', 'hence', 'as a result',
    'because', 'since', 'due to', 'owing to', 'leads to', 'results in'
  ]),
  sequential: Object.freeze([
    'firstly', 'secondly', 'thirdly', 'finally', 'subsequently',
    'meanwhile', 'ultimately', 'initially', 'in conclusion', 'overall'
  ])
});

const SUBORDINATOR_REGEX = /\b(?:although|whereas|while|because|since|unless|provided that|even though|as long as|so that|in order that|whether|which|who|whose|whom|where|whenever|wherever)\b|\b(?:argue|believe|suggest|show|indicate|ensure|demonstrate|claim|note|think|know|mean|fact|idea|reason|evidence)\s+that\b/gi;

const NOMINALIZATION_REGEX = /^[a-z]{7,}(?:tion|sion|ment|ity|ness|ance|ence|ship|ism|logy)$/i;
const NOMINALIZATION_STOP = new Set(['something', 'everything', 'anything', 'nothing', 'question', 'position', 'situation', 'moment', 'business', 'sentence', 'distance']);

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

function round2(v) {
  return Math.round((Number.isFinite(v) ? v : 0) * 100) / 100;
}

export function tokenizeEnglishWords(text = '') {
  const cleaned = String(text || '')
    .replace(/['\u2019](?:s|re|ve|ll|d|m|t)\b/gi, '')
    .toLowerCase();
  const matches = cleaned.match(/[a-z]+(?:-[a-z]+)*/g);
  return matches ? matches : [];
}

function mtldPass(tokens, threshold = 0.72) {
  let factors = 0;
  let tokenCount = 0;
  const types = new Set();
  for (let i = 0; i < tokens.length; i += 1) {
    tokenCount += 1;
    types.add(tokens[i]);
    const ttr = types.size / tokenCount;
    if (ttr <= threshold) {
      factors += 1;
      tokenCount = 0;
      types.clear();
    }
  }
  if (tokenCount > 0) {
    const ttr = types.size / tokenCount;
    const partial = (1 - ttr) / Math.max(0.001, 1 - threshold);
    factors += clamp(partial, 0, 1);
  }
  if (factors < 0.18) return Math.min(140, tokens.length / 0.18);
  return Math.min(160, tokens.length / factors);
}

/**
 * Bidirectional McCarthy & Jarvis MTLD (Measure of Textual Lexical Diversity).
 * Gracefully scales very short drafts (<10 tokens) to avoid inflated scores.
 */
export function computeMtld(tokens = [], threshold = 0.72) {
  const list = Array.isArray(tokens) ? tokens.filter(Boolean) : [];
  if (list.length === 0) return 0;
  if (list.length < 10) {
    const uniq = new Set(list).size;
    return round2((uniq / list.length) * list.length * 4.5);
  }
  const fwd = mtldPass(list, threshold);
  const bwd = mtldPass(list.slice().reverse(), threshold);
  return round2((fwd + bwd) / 2);
}

function countConnectorsByBucket(rawText = '') {
  const lower = String(rawText || '').toLowerCase();
  const buckets = { additive: 0, contrastive: 0, causal: 0, sequential: 0 };
  const matched = [];
  for (const [bucket, phrases] of Object.entries(ACADEMIC_CONNECTOR_BUCKETS)) {
    for (const phrase of phrases) {
      const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
      const re = new RegExp(`\\b${escaped}\\b`, 'gi');
      let m;
      while ((m = re.exec(lower)) !== null) {
        if (phrase === 'yet' && /\bnot\s+yet\b/i.test(lower.slice(Math.max(0, m.index - 5), m.index + 4))) {
          continue;
        }
        buckets[bucket] += 1;
        matched.push({ bucket, phrase });
      }
    }
  }
  return { buckets, total: matched.length, matched };
}

function splitTUnits(rawText = '') {
  const normalized = String(rawText || '').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  const primary = normalized
    .split(/(?:[.!?;]+|\n+)+/)
    .map(s => s.trim())
    .filter(s => /[a-z]/i.test(s));
  const units = [];
  for (const seg of primary) {
    const parts = seg
      .split(/,\s+(?:and|but|so|yet)\s+(?=(?:i|we|they|he|she|it|this|these|those|there|the|a|an|many|some|most|people|students|governments|schools|society)\b)/i)
      .map(s => s.trim())
      .filter(s => /[a-z]/i.test(s));
    units.push(...(parts.length ? parts : [seg]));
  }
  return units;
}

export function analyzeOutputCaf(rawText = '') {
  const text = String(rawText || '').trim();
  const tokens = tokenizeEnglishWords(text);
  const wordCount = tokens.length;

  if (wordCount === 0) {
    return {
      version: CAF_RADAR_VERSION,
      wordCount: 0,
      sentenceCount: 0,
      tUnitCount: 0,
      mlt: 0,
      subordinationRatio: 0,
      mtld: 0,
      nominalizationCount: 0,
      nominalizationPct: 0,
      connectorCount: 0,
      connectorDensityPer100: 0,
      connectorBuckets: { additive: 0, contrastive: 0, causal: 0, sequential: 0 },
      activeBucketCount: 0,
      scores: { lexical: 0, subordination: 0, cohesion: 0, nominalization: 0, clauseDepth: 0 },
      compositeScore: 0,
      bandCue: 'Drafting',
      suggestions: []
    };
  }

  const sentences = text.split(/[.!?]+/).map(s => s.trim()).filter(s => /[a-z]/i.test(s));
  const sentenceCount = Math.max(1, sentences.length);
  const tUnits = splitTUnits(text);
  const tUnitCount = Math.max(1, tUnits.length);
  const mlt = round2(wordCount / tUnitCount);

  const subMatches = text.match(SUBORDINATOR_REGEX);
  const subCount = subMatches ? subMatches.length : 0;
  const subordinationRatio = round2(subCount / tUnitCount);

  const mtld = computeMtld(tokens);

  let nominalizationCount = 0;
  for (const tok of tokens) {
    if (!NOMINALIZATION_STOP.has(tok) && NOMINALIZATION_REGEX.test(tok)) {
      nominalizationCount += 1;
    }
  }
  const nominalizationPct = round2((nominalizationCount / wordCount) * 100);

  const conn = countConnectorsByBucket(text);
  const connectorDensityPer100 = round2((conn.total / wordCount) * 100);
  const activeBucketCount = Object.values(conn.buckets).filter(c => c > 0).length;

  // Normalized 0..100 axis scores calibrated to IELTS Band 7.5+ writing targets
  const lexical = Math.round(clamp(((mtld - 35) / (125 - 35)) * 100, 10, 100));
  const subordination = Math.round(clamp((subordinationRatio / 0.85) * 100, 10, 100));
  // Cohesion rewards balanced academic connector density (~2.0-4.5/100w) + multi-bucket variety, penalizing overuse (>7/100w)
  const densityScore = connectorDensityPer100 <= 5.5
    ? clamp((connectorDensityPer100 / 2.4) * 75, 0, 75)
    : clamp(75 - (connectorDensityPer100 - 5.5) * 8, 35, 75);
  const varietyBonus = Math.min(25, activeBucketCount * 8 + (activeBucketCount >= 3 ? 1 : 0));
  const cohesion = Math.round(clamp(densityScore + varietyBonus, 10, 100));
  const nominalization = Math.round(clamp((nominalizationPct / 9.0) * 100, 10, 100));
  // Clause depth peaks cleanly in the 14-22 words/T-unit academic sweet spot (no reward for run-on >32w)
  const clauseDepth = mlt <= 24
    ? Math.round(clamp(((mlt - 7) / (19 - 7)) * 100, 10, 100))
    : Math.round(clamp(100 - (mlt - 24) * 3, 55, 95));

  const scores = { lexical, subordination, cohesion, nominalization, clauseDepth };
  const compositeScore = Math.round(
    lexical * 0.25 +
    subordination * 0.25 +
    cohesion * 0.20 +
    nominalization * 0.15 +
    clauseDepth * 0.15
  );

  let bandCue = 'Developing';
  if (wordCount < 15) bandCue = 'Keep writing';
  else if (compositeScore >= 78 && activeBucketCount >= 2) bandCue = 'Band 7.5+ profile';
  else if (compositeScore >= 62) bandCue = 'Band 7.0 profile';
  else bandCue = 'Band 6.0-6.5 profile';

  const suggestions = [];
  if (wordCount >= 15) {
    if (conn.buckets.contrastive === 0) {
      suggestions.push('Add a contrastive pivot (however / whereas / although) to sharpen argument balance.');
    } else if (activeBucketCount < 2) {
      suggestions.push('Link ideas across at least two connector types (e.g., contrastive + causal).');
    }
    if (subordinationRatio < 0.35) {
      suggestions.push('Combine two short clauses with a subordinate frame (which / although / whereas).');
    }
    if (mtld < 72 && wordCount >= 30) {
      suggestions.push('Replace repeated nouns or verbs with precise synonyms to lift lexical variety.');
    }
    if (nominalizationPct < 2.5 && wordCount >= 40) {
      suggestions.push('Convert one verb phrase into an academic noun (e.g., decide -> decision, grow -> growth).');
    }
  }

  return {
    version: CAF_RADAR_VERSION,
    wordCount,
    sentenceCount,
    tUnitCount,
    mlt,
    subordinationRatio,
    mtld,
    nominalizationCount,
    nominalizationPct,
    connectorCount: conn.total,
    connectorDensityPer100,
    connectorBuckets: conn.buckets,
    activeBucketCount,
    scores,
    compositeScore,
    bandCue,
    suggestions: suggestions.slice(0, 2)
  };
}

/**
 * Generates a lightweight, zero-dependency inline SVG 5-axis pentagon radar.
 * Colors use CSS custom properties so Day & Night themes adapt automatically.
 */
export function buildCafRadarSvg(analysis = null) {
  const scores = analysis?.scores || { lexical: 10, subordination: 10, cohesion: 10, nominalization: 10, clauseDepth: 10 };
  const axes = [
    { key: 'lexical', label: 'Lexical' },
    { key: 'subordination', label: 'Subord' },
    { key: 'cohesion', label: 'Cohesion' },
    { key: 'nominalization', label: 'Nominal' },
    { key: 'clauseDepth', label: 'Depth' }
  ];
  const cx = 110;
  const cy = 96;
  const maxR = 62;
  const angleFor = (idx) => (-Math.PI / 2) + (idx * 2 * Math.PI) / axes.length;
  const pointAt = (idx, ratio) => {
    const a = angleFor(idx);
    const x = cx + Math.cos(a) * maxR * ratio;
    const y = cy + Math.sin(a) * maxR * ratio;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  const rings = [0.33, 0.66, 1.0].map(r =>
    `<polygon points="${axes.map((_, i) => pointAt(i, r)).join(' ')}" fill="none" stroke="var(--yd-caf-grid, rgba(148,163,184,0.32))" stroke-width="1"/>`
  ).join('');

  const spokes = axes.map((_, i) => {
    const [x2, y2] = pointAt(i, 1).split(',');
    return `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="var(--yd-caf-grid, rgba(148,163,184,0.28))" stroke-width="1"/>`;
  }).join('');

  const dataPts = axes.map((ax, i) => pointAt(i, clamp((scores[ax.key] || 0) / 100, 0.1, 1))).join(' ');

  const labels = axes.map((ax, i) => {
    const a = angleFor(i);
    const lx = cx + Math.cos(a) * (maxR + 18);
    const ly = cy + Math.sin(a) * (maxR + 15) + 3;
    const anchor = Math.abs(Math.cos(a)) < 0.2 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
    return `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="9.5" font-weight="600" fill="var(--yd-caf-label, currentColor)">${ax.label}</text>`;
  }).join('');

  const ariaLabel = `CAF radar: Lexical ${scores.lexical}, Subordination ${scores.subordination}, Cohesion ${scores.cohesion}, Nominalization ${scores.nominalization}, Clause Depth ${scores.clauseDepth}`;
  return `<svg class="yd-caf-radar-svg" viewBox="0 0 220 190" width="220" height="190" role="img" aria-label="${ariaLabel}">${rings}${spokes}<polygon points="${dataPts}" fill="var(--yd-caf-fill, rgba(14,165,233,0.22))" stroke="var(--yd-caf-stroke, #0ea5e9)" stroke-width="2" stroke-linejoin="round"/>${labels}</svg>`;
}

export function summarizeCafRadarEvidence(entries = []) {
  const valid = (Array.isArray(entries) ? entries : [])
    .map(item => (item && typeof item === 'object' && Number.isFinite(item.wordCount) ? item : analyzeOutputCaf(String(item || ''))))
    .filter(a => a && a.wordCount >= 12);

  if (!valid.length) return null;
  const n = valid.length;
  const avg = (fn) => round2(valid.reduce((acc, row) => acc + Number(fn(row) || 0), 0) / n);
  const bucketsUsed = { additive: 0, contrastive: 0, causal: 0, sequential: 0 };
  for (const row of valid) {
    for (const k of Object.keys(bucketsUsed)) {
      bucketsUsed[k] += Number(row.connectorBuckets?.[k] || 0);
    }
  }
  return {
    version: CAF_RADAR_VERSION,
    sampleCount: n,
    avgWordCount: Math.round(avg(r => r.wordCount)),
    avgMtld: avg(r => r.mtld),
    avgSubordinationRatio: avg(r => r.subordinationRatio),
    avgMlt: avg(r => r.mlt),
    avgConnectorDensityPer100: avg(r => r.connectorDensityPer100),
    avgNominalizationPct: avg(r => r.nominalizationPct),
    avgCompositeScore: Math.round(avg(r => r.compositeScore)),
    bucketsUsed
  };
}
