/**
 * p2-output-cohesion-stance.mjs — YanDao v22.22.0
 * Zero-dependency offline Active Output Cohesion-Chain, Epistemic Stance Balance,
 * and Derivational Word-Family Flexibility Engine.
 * Strict CSP-safe, 0 CJK, pure ESM.
 */

import { splitSentences, tokenizeWords, normalizeStem } from './discourse.mjs';

export const COHESION_STANCE_VERSION = '22.22.0';
export const IELTS_ADJACENT_OVERLAP_BENCHMARK = 0.442;

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'when', 'while',
  'for', 'of', 'in', 'on', 'at', 'to', 'from', 'by', 'with', 'as', 'into',
  'about', 'between', 'through', 'during', 'before', 'after', 'above', 'below',
  'up', 'down', 'out', 'off', 'over', 'under', 'is', 'am', 'are', 'was', 'were',
  'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will',
  'would', 'shall', 'should', 'can', 'could', 'may', 'might', 'must', 'that',
  'which', 'who', 'whom', 'whose', 'this', 'these', 'those', 'it', 'its', 'they',
  'them', 'their', 'we', 'us', 'our', 'you', 'your', 'i', 'me', 'my', 'he', 'him',
  'his', 'she', 'her', 'not', 'no', 'nor', 'so', 'too', 'very', 'just', 'also',
  'there', 'here', 'such', 'than', 'more', 'most', 'less', 'some', 'any', 'each',
  'every', 'all', 'both', 'few', 'many', 'much', 'other', 'another'
]);

const ANAPHORIC_BRIDGE_RE = /\b(?:this|these|that|those|such)\s+[a-z]{3,}\b|\b(?:however|therefore|consequently|moreover|furthermore|nonetheless|nevertheless|meanwhile|instead|similarly|likewise|for\s+instance|for\s+example|in\s+contrast|as\s+a\s+result)\b/i;

const ACADEMIC_HEDGES = [
  { term: 'may', re: /\bmay\b/gi },
  { term: 'might', re: /\bmight\b/gi },
  { term: 'tend to', re: /\btends?\s+to\b/gi },
  { term: 'appear to', re: /\bappears?\s+to\b/gi },
  { term: 'seem to', re: /\bseems?\s+to\b/gi },
  { term: 'suggest', re: /\bsuggests?\b/gi },
  { term: 'indicate', re: /\bindicates?\b/gi },
  { term: 'arguably', re: /\barguably\b/gi },
  { term: 'relatively', re: /\brelatively\b/gi },
  { term: 'largely', re: /\blargely\b/gi },
  { term: 'potentially', re: /\bpotentially\b/gi },
  { term: 'likely', re: /\blikely\b/gi }
];

const CASUAL_HEDGES = [
  { term: 'maybe', re: /\bmaybe\b/gi, upgrade: 'perhaps / may' },
  { term: 'sort of', re: /\bsort\s+of\b/gi, upgrade: 'somewhat / relatively' },
  { term: 'kind of', re: /\bkind\s+of\b/gi, upgrade: 'somewhat / partly' },
  { term: 'kinda', re: /\bkinda\b/gi, upgrade: 'somewhat' },
  { term: 'probably', re: /\bprobably\b/gi, upgrade: 'likely / plausibly' }
];

const EVIDENCE_BOOSTERS = [
  { term: 'demonstrate', re: /\bdemonstrates?\b/gi },
  { term: 'clearly', re: /\bclearly\b/gi },
  { term: 'significantly', re: /\bsignificantly\b/gi },
  { term: 'substantially', re: /\bsubstantially\b/gi },
  { term: 'undoubtedly', re: /\bundoubtedly\b/gi },
  { term: 'consistently', re: /\bconsistently\b/gi },
  { term: 'strongly', re: /\bstrongly\b/gi },
  { term: 'evidently', re: /\bevidently\b/gi }
];

const SWEEPING_BOOSTERS = [
  { term: 'always', re: /\balways\b/gi, upgrade: 'tends to / consistently' },
  { term: 'never', re: /\bnever\b/gi, upgrade: 'rarely / seldom' },
  { term: 'completely', re: /\bcompletely\b/gi, upgrade: 'largely / substantially' },
  { term: 'totally', re: /\btotally\b/gi, upgrade: 'largely / significantly' },
  { term: 'really', re: /\breally\b/gi, upgrade: 'significantly / notably' },
  { term: 'obviously', re: /\bobviously\b/gi, upgrade: 'evidently / clearly' },
  { term: 'prove', re: /\bproves?\b/gi, upgrade: 'demonstrate / suggest' },
  { term: 'everyone', re: /\beveryone\b/gi, upgrade: 'many people / most learners' }
];

const IRREGULAR_WORD_FAMILIES = [
  ['decide', 'decision', 'decisive', 'decisively', 'indecisive'],
  ['choose', 'chose', 'chosen', 'choice', 'choices'],
  ['grow', 'grew', 'grown', 'growth', 'growing'],
  ['solve', 'solution', 'solutions', 'solvable', 'resolve', 'resolution'],
  ['strong', 'strength', 'strengthen', 'strongly'],
  ['apply', 'application', 'applications', 'applicable', 'applicant'],
  ['succeed', 'success', 'successful', 'successfully', 'unsuccessful'],
  ['vary', 'variety', 'various', 'variation', 'variable'],
  ['explain', 'explanation', 'explanatory'],
  ['describe', 'description', 'descriptive'],
  ['produce', 'production', 'productive', 'productivity', 'product'],
  ['reduce', 'reduction', 'reduced'],
  ['consume', 'consumption', 'consumer'],
  ['respond', 'response', 'responsive', 'responsibility', 'responsible'],
  ['depend', 'dependent', 'dependence', 'independent', 'independence'],
  ['compare', 'comparison', 'comparative', 'comparable'],
  ['sustain', 'sustainable', 'sustainability', 'sustained'],
  ['maintain', 'maintenance'],
  ['analyze', 'analyse', 'analysis', 'analytical'],
  ['economy', 'economic', 'economical', 'economics', 'economist'],
  ['create', 'creation', 'creative', 'creativity'],
  ['flex', 'flexible', 'flexibility', 'inflexible'],
  ['able', 'ability', 'enable', 'unable', 'capability', 'capable'],
  ['wide', 'width', 'widen', 'widely'],
  ['deep', 'depth', 'deepen', 'deeply'],
  ['long', 'length', 'lengthen'],
  ['high', 'height', 'heighten'],
  ['believe', 'belief', 'believable'],
  ['lose', 'loss', 'lost'],
  ['die', 'death', 'dead', 'deadly'],
  ['speak', 'speech', 'spoken', 'speaker'],
  ['know', 'knowledge', 'knowledgeable', 'known'],
  ['think', 'thought', 'thoughtful'],
  ['impede', 'impediment', 'impeding', 'impeded'],
  ['concede', 'concession', 'concessions', 'conceding'],
  ['mitigate', 'mitigation', 'mitigating', 'mitigated'],
  ['parallel', 'parallels', 'paralleled'],
  ['benchmark', 'benchmarks', 'benchmarked', 'benchmarking']
];

const FAMILY_INDEX = new Map();
for (const group of IRREGULAR_WORD_FAMILIES) {
  const canonical = group[0];
  for (const member of group) {
    FAMILY_INDEX.set(member.toLowerCase(), canonical);
  }
}

const DERIVATIONAL_SUFFIX_RE = /(?:izations?|isations?|ational|fulness|ousness|iveness|ilities|ability|ibility|ization|isation|ication|atively|itively|lessly|ments?|tions?|sions?|ances?|ences?|ities|iness|ative|itive|fully|ously|ively|ingly|edly|able|ible|ment|tion|sion|ance|ence|ness|less|ship|hood|ward|wise|ize|ise|ify|ate|ful|ous|ive|ish|ist|ism|ity|ial|ual|ing|ies|ied|ers?|est|ed|es|ly|al|ic|s)$/i;

function contentStems(sentence) {
  const words = tokenizeWords(String(sentence || ''));
  const stems = new Set();
  for (const w of words) {
    if (!w || w.length < 3 || STOP_WORDS.has(w)) continue;
    const st = normalizeStem(w);
    if (st && st.length >= 3) stems.add(st);
  }
  return stems;
}

function countMatches(text, rules) {
  const hits = [];
  let total = 0;
  for (const rule of rules) {
    const m = text.match(rule.re);
    if (m && m.length) {
      total += m.length;
      hits.push({ term: rule.term, count: m.length, upgrade: rule.upgrade || '' });
    }
  }
  return { total, hits };
}

/**
 * Compute adjacent-sentence given-new lexical overlap and Cold Jump links.
 */
export function analyzeCohesionChain(rawText = '') {
  const text = String(rawText || '').trim();
  const sentences = splitSentences(text).filter(s => tokenizeWords(s).length >= 3);
  if (sentences.length < 2) {
    return {
      sentenceCount: sentences.length,
      pairCount: 0,
      linkedPairs: 0,
      coldJumpCount: 0,
      overlapRatio: 0,
      benchmark: IELTS_ADJACENT_OVERLAP_BENCHMARK,
      pairs: [],
      bandCue: sentences.length === 0 ? 'Waiting for draft' : 'Add a 2nd sentence to check flow'
    };
  }

  const stemSets = sentences.map(contentStems);
  const pairs = [];
  let linkedPairs = 0;
  let coldJumpCount = 0;

  for (let i = 0; i < sentences.length - 1; i++) {
    const prev = stemSets[i];
    const next = stemSets[i + 1];
    const shared = [];
    for (const st of prev) {
      if (next.has(st)) shared.push(st);
    }
    const hasBridge = ANAPHORIC_BRIDGE_RE.test(sentences[i + 1]);
    const linked = shared.length > 0 || hasBridge;
    if (linked) linkedPairs += 1;
    else coldJumpCount += 1;
    pairs.push({
      fromIndex: i,
      toIndex: i + 1,
      linked,
      coldJump: !linked,
      sharedStems: shared.slice(0, 4),
      hasAnaphoricBridge: hasBridge
    });
  }

  const pairCount = pairs.length;
  const overlapRatio = Number((linkedPairs / Math.max(1, pairCount)).toFixed(3));
  const bandCue = coldJumpCount === 0 && overlapRatio >= IELTS_ADJACENT_OVERLAP_BENCHMARK
    ? 'Cohesive flow'
    : coldJumpCount === 1
      ? '1 cold jump'
      : `${coldJumpCount} cold jumps`;

  return {
    sentenceCount: sentences.length,
    pairCount,
    linkedPairs,
    coldJumpCount,
    overlapRatio,
    benchmark: IELTS_ADJACENT_OVERLAP_BENCHMARK,
    pairs,
    bandCue
  };
}

/**
 * Render an accessible inline SVG cohesion-chain strip (S1 —●— S2 —○— S3).
 */
export function buildCohesionChainSvg(chain) {
  const count = Math.min(8, Math.max(0, Number(chain?.sentenceCount || 0)));
  if (count < 2) return '';
  const pairs = Array.isArray(chain?.pairs) ? chain.pairs.slice(0, count - 1) : [];
  const step = 46;
  const padX = 20;
  const width = padX * 2 + (count - 1) * step;
  const height = 34;
  const cy = 15;
  const parts = [];
  for (let i = 0; i < count - 1; i++) {
    const x1 = padX + i * step;
    const x2 = padX + (i + 1) * step;
    const mid = (x1 + x2) / 2;
    const pair = pairs[i];
    const isCold = Boolean(pair?.coldJump);
    parts.push(
      `<line x1="${x1 + 8}" y1="${cy}" x2="${x2 - 8}" y2="${cy}" stroke="currentColor" stroke-opacity="${isCold ? '0.28' : '0.65'}" stroke-width="1.6"${isCold ? ' stroke-dasharray="3 3"' : ''}/>`
    );
    parts.push(
      isCold
        ? `<circle cx="${mid}" cy="${cy}" r="3.5" fill="var(--surface, #fff)" stroke="var(--warning, #d97706)" stroke-width="1.6"/>`
        : `<circle cx="${mid}" cy="${cy}" r="3.2" fill="var(--study-jade, #0f766e)"/>`
    );
  }
  for (let i = 0; i < count; i++) {
    const cx = padX + i * step;
    parts.push(`<circle cx="${cx}" cy="${cy}" r="7.5" fill="var(--surface-elevated, #f3f4f6)" stroke="currentColor" stroke-opacity="0.35" stroke-width="1.2"/>`);
    parts.push(`<text x="${cx}" y="${cy + 3.2}" text-anchor="middle" font-size="8.5" font-weight="600" fill="currentColor">S${i + 1}</text>`);
  }
  const label = `Sentence cohesion chain: ${chain.linkedPairs} of ${chain.pairCount} links connected, ${chain.coldJumpCount} cold jumps.`;
  return `<svg class="yd-cohesion-svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${label}">${parts.join('')}</svg>`;
}

/**
 * Analyze academic epistemic stance balance (hedges vs boosters + sweeping flags).
 */
export function analyzeEpistemicStance(rawText = '') {
  const text = String(rawText || '').trim();
  if (!text) {
    return {
      hedges: 0,
      casualHedges: 0,
      boosters: 0,
      sweepingBoosters: 0,
      status: 'empty',
      statusLabel: 'Waiting for draft',
      nudges: []
    };
  }
  const acadHedge = countMatches(text, ACADEMIC_HEDGES);
  const casHedge = countMatches(text, CASUAL_HEDGES);
  const evidBoost = countMatches(text, EVIDENCE_BOOSTERS);
  const sweepBoost = countMatches(text, SWEEPING_BOOSTERS);

  const nudges = [];
  for (const h of sweepBoost.hits.slice(0, 2)) {
    nudges.push(`Soften sweeping "${h.term}" -> "${h.upgrade}"`);
  }
  for (const h of casHedge.hits.slice(0, 2)) {
    nudges.push(`Upgrade casual "${h.term}" -> "${h.upgrade}"`);
  }

  let status = 'balanced';
  let statusLabel = 'Balanced stance';
  if (sweepBoost.total > 0) {
    status = 'over_boosted';
    statusLabel = `${sweepBoost.total} sweeping claim${sweepBoost.total > 1 ? 's' : ''}`;
  } else if (casHedge.total > 0) {
    status = 'casual_hedge';
    statusLabel = `${casHedge.total} casual hedge${casHedge.total > 1 ? 's' : ''}`;
  } else if (acadHedge.total === 0 && evidBoost.total === 0 && tokenizeWords(text).length >= 30) {
    status = 'flat';
    statusLabel = 'Add a hedge or evidence verb';
    nudges.push('Add calibrated stance (e.g., "tends to", "suggests", or "significantly")');
  }

  return {
    hedges: acadHedge.total,
    casualHedges: casHedge.total,
    boosters: evidBoost.total,
    sweepingBoosters: sweepBoost.total,
    status,
    statusLabel,
    nudges: nudges.slice(0, 3)
  };
}

function derivationalRoot(word) {
  let w = String(word || '').toLowerCase().replace(/[^a-z]/g, '');
  if (w.length < 4) return w;
  for (let pass = 0; pass < 2; pass++) {
    const stripped = w.replace(DERIVATIONAL_SUFFIX_RE, '');
    if (stripped.length >= 4 && stripped !== w) {
      w = stripped;
    } else {
      break;
    }
  }
  return w;
}

/**
 * Match a target word in learner output across exact, inflected, and derivational word-family forms.
 */
export function matchTargetWordFamily(rawDraft = '', rawTarget = '') {
  const target = String(rawTarget || '').trim().toLowerCase().replace(/[^a-z'-]/g, '');
  if (!target) return { matched: false, matchKind: null, matchedForm: '' };
  const tokens = tokenizeWords(String(rawDraft || ''));
  if (!tokens.length) return { matched: false, matchKind: null, matchedForm: '' };

  for (const tok of tokens) {
    if (tok === target) {
      return { matched: true, matchKind: 'exact', matchedForm: tok };
    }
  }

  const targetInflectStem = target.replace(/(ing|ed|es|s)$/i, '');
  if (targetInflectStem.length >= 4) {
    for (const tok of tokens) {
      const tokInflectStem = tok.replace(/(ing|ed|es|s)$/i, '');
      if (tokInflectStem === targetInflectStem || (tok.startsWith(targetInflectStem) && tok.length <= targetInflectStem.length + 4)) {
        return { matched: true, matchKind: 'inflected', matchedForm: tok };
      }
    }
  }

  const targetFamily = FAMILY_INDEX.get(target);
  if (targetFamily) {
    for (const tok of tokens) {
      if (FAMILY_INDEX.get(tok) === targetFamily) {
        return { matched: true, matchKind: 'derivational', matchedForm: tok };
      }
    }
  }

  const targetRoot = derivationalRoot(target);
  if (targetRoot.length >= 4) {
    for (const tok of tokens) {
      if (tok.length < 4) continue;
      const tokRoot = derivationalRoot(tok);
      if (tokRoot === targetRoot) {
        return { matched: true, matchKind: 'derivational', matchedForm: tok };
      }
    }
  }

  return { matched: false, matchKind: null, matchedForm: '' };
}

/**
 * Summarize cohesion & epistemic stance evidence across writing/transfer attempts for Battle Reports.
 */
export function summarizeCohesionStanceEvidence(transferAttempts = []) {
  const list = Array.isArray(transferAttempts) ? transferAttempts : [];
  let analyzedDrafts = 0;
  let overlapSum = 0;
  let totalColdJumps = 0;
  let totalAcademicHedges = 0;
  let totalEvidenceBoosters = 0;
  let totalSweepingBoosters = 0;
  let totalCasualHedges = 0;

  for (const att of list) {
    const text = String(att?.responseText || att?.draft || att?.firstAnswer || att?.answer || att?.text || '').trim();
    if (!text || tokenizeWords(text).length < 15) continue;
    const chain = analyzeCohesionChain(text);
    const stance = analyzeEpistemicStance(text);
    analyzedDrafts += 1;
    overlapSum += Number(chain.overlapRatio || 0);
    totalColdJumps += Number(chain.coldJumpCount || 0);
    totalAcademicHedges += Number(stance.hedges || 0);
    totalEvidenceBoosters += Number(stance.boosters || 0);
    totalSweepingBoosters += Number(stance.sweepingBoosters || 0);
    totalCasualHedges += Number(stance.casualHedges || 0);
  }

  return {
    version: COHESION_STANCE_VERSION,
    analyzed_drafts: analyzedDrafts,
    mean_adjacent_overlap: analyzedDrafts > 0 ? Number((overlapSum / analyzedDrafts).toFixed(3)) : 0,
    benchmark_overlap: IELTS_ADJACENT_OVERLAP_BENCHMARK,
    total_cold_jumps: totalColdJumps,
    academic_hedges: totalAcademicHedges,
    evidence_boosters: totalEvidenceBoosters,
    sweeping_boosters: totalSweepingBoosters,
    casual_hedges: totalCasualHedges
  };
}

export function formatCohesionStanceMarkdown(ev = null) {
  if (!ev || !ev.analyzed_drafts) return '';
  return [
    '## Output Cohesion & Epistemic Stance',
    `- Drafts analyzed: ${ev.analyzed_drafts} | Mean adjacent overlap: ${(Number(ev.mean_adjacent_overlap || 0) * 100).toFixed(1)}% (benchmark ${(Number(ev.benchmark_overlap || IELTS_ADJACENT_OVERLAP_BENCHMARK) * 100).toFixed(1)}%) | Cold jumps: ${ev.total_cold_jumps}`,
    `- Stance balance: ${ev.academic_hedges} academic hedges · ${ev.evidence_boosters} evidence boosters · ${ev.sweeping_boosters} sweeping flags · ${ev.casual_hedges} casual hedges`
  ].join('\n');
}
