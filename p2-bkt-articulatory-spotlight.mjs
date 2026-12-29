/**
 * YanDao v22.16.0 — Focus Spotlight 4-Parameter BKT Mastery Tracker
 * & Offline Inline-SVG Articulatory Vocal-Tract Cue Drawer
 *
 * Pure ESM, zero external dependencies, 0 CJK.
 * Grounded in 2025-2026 adaptive micro-learning research:
 *   - Bounded 4-parameter Bayesian Knowledge Tracing (pG, pS in [0.01, 0.30])
 *   - Auto-remediation slot trigger (pL < 0.60) + soft graduation at pL >= 0.85
 *     with 48-hour spaced re-check cooldown (prevents absorbing-state drift)
 *   - Offline sagittal vocal-tract SVG cue drawer for US English contrasts
 *     (/v/-/w/, /I/-/i:/, silent-b, dark-/l/, /theta/-/s/)
 */

export const BKT_SPOTLIGHT_VERSION = '22.16.0';

export const BKT_DEFAULTS = Object.freeze({
  pL0: 0.25,
  pT: 0.20,
  pG: 0.18,
  pS: 0.12,
  remediationThreshold: 0.60,
  graduationThreshold: 0.85,
  cooldownHours: 48
});

export const ARTICULATORY_PROFILES = Object.freeze({
  'v-w': Object.freeze({
    id: 'v-w',
    skillTag: 'phonics:v-w',
    title: 'Labiodental /v/ vs. Bilabial /w/',
    targetCue: 'Lightly touch upper front teeth onto lower lip and vibrate vocal cords continuously for /v/.',
    contrastCue: 'Round both lips forward with zero teeth contact for /w/.',
    examples: ['vomit (VAH-mit)', 'very / wary', 'vine / wine'],
    keywords: /\b(?:vomit|vine|wine|very|wary|vest|west|\/v\/|labiodental|lip[\s-]?teeth)\b/i,
    zone: 'labiodental',
    voiced: true,
    tonguePath: 'M 74 106 Q 112 96 148 100 Q 176 105 190 128',
    focusPoint: { x: 64, y: 78, label: 'Teeth + Lower Lip' }
  }),
  'short-i-long-ee': Object.freeze({
    id: 'short-i-long-ee',
    skillTag: 'phonics:short-i-long-ee',
    title: 'Lax Short /I/ vs. Tense Long /i:/',
    targetCue: 'Keep jaw slightly looser and tongue front-mid relaxed for crisp /I/ (mitigate, live).',
    contrastCue: 'Spread lips gently and raise front tongue high toward the hard palate for /i:/ (leave).',
    examples: ['mitigate (MI-ti-gate)', 'live / leave', 'ship / sheep'],
    keywords: /\b(?:mitigate|short[\s-]?i|long[\s-]?e|\/ɪ\/|\/iː\/|ship|sheep|bit|beat)\b/i,
    zone: 'front-vowel',
    voiced: true,
    tonguePath: 'M 72 95 Q 110 74 150 86 Q 176 96 190 128',
    focusPoint: { x: 108, y: 78, label: 'Relaxed Front Tongue' }
  }),
  'silent-b': Object.freeze({
    id: 'silent-b',
    skillTag: 'phonics:silent-b',
    title: 'Silent -b After /m/ (Zero Final Pop)',
    targetCue: 'Close both lips for nasal /m/ and let airflow exit the nose; release softly with NO /p/ or /b/ burst.',
    contrastCue: 'Avoid snapping the lips apart into an extra final stop consonant.',
    examples: ['lamb (/laem/)', 'climb', 'thumb', 'debt'],
    keywords: /\b(?:lamb|climb|thumb|crumb|numb|debt|doubt|silent[\s-]?b)\b/i,
    zone: 'bilabial-nasal',
    voiced: true,
    tonguePath: 'M 74 108 Q 115 102 152 104 Q 178 108 190 128',
    focusPoint: { x: 56, y: 80, label: 'Closed Lips (No Pop)' }
  }),
  'dark-l': Object.freeze({
    id: 'dark-l',
    skillTag: 'phonics:dark-l',
    title: 'US Dark /l/ (Velarized Final L)',
    targetCue: 'Pull the back of the tongue gently toward the soft palate (velum) with unrounded lips and slight jaw drop.',
    contrastCue: 'Do not substitute a flat /f/ or tense /w/; keep the tongue back dark and resonant.',
    examples: ['shovel (SHUH-vul)', 'parallel', 'feel', 'people'],
    keywords: /\b(?:shovel|parallel|dark[\s-]?l|\/ɫ\/|velar|syllable[\s-]?final[\s-]?l)\b/i,
    zone: 'velar',
    voiced: true,
    tonguePath: 'M 76 92 Q 118 106 156 78 Q 180 86 192 128',
    focusPoint: { x: 156, y: 76, label: 'Back Tongue -> Velum' }
  }),
  'th-s': Object.freeze({
    id: 'th-s',
    skillTag: 'phonics:th-s',
    title: 'Interdental /th/ vs. Alveolar /s/',
    targetCue: 'Rest the tongue tip lightly between the upper and lower teeth and push steady air through.',
    contrastCue: 'Pulling the tongue tip behind the gum ridge turns /th/ into /s/ or /z/.',
    examples: ['think / sink', 'worth / worse', 'path / pass'],
    keywords: /\b(?:think|sink|worth|worse|interdental|\/θ\/|\/ð\/|th[\s-]?sound)\b/i,
    zone: 'interdental',
    voiced: false,
    tonguePath: 'M 63 82 Q 108 92 148 98 Q 176 104 190 128',
    focusPoint: { x: 66, y: 82, label: 'Tongue Tip at Teeth' }
  })
});

function clamp(v, lo, hi) {
  if (!Number.isFinite(v)) return lo;
  return Math.max(lo, Math.min(hi, v));
}

function round4(v) {
  return Math.round((Number.isFinite(v) ? v : 0) * 10000) / 10000;
}

export function resolveArticulatoryProfile(input = null) {
  if (!input) return null;
  if (typeof input === 'string') {
    const clean = input.trim().toLowerCase();
    const key = clean.replace(/^phonics:/, '');
    if (ARTICULATORY_PROFILES[key]) return ARTICULATORY_PROFILES[key];
    for (const prof of Object.values(ARTICULATORY_PROFILES)) {
      if (prof.keywords.test(clean)) return prof;
    }
    return null;
  }
  if (typeof input === 'object') {
    const blob = [
      input.skillTag,
      input.title,
      input.cueEn,
      input.audioText,
      input.atomicCode,
      ...(Array.isArray(input.examples) ? input.examples.map(e => (typeof e === 'string' ? e : `${e?.text || ''} ${e?.note || ''}`)) : [])
    ].filter(Boolean).join(' ');
    for (const prof of Object.values(ARTICULATORY_PROFILES)) {
      if (prof.keywords.test(blob)) return prof;
    }
  }
  return null;
}

export function deriveSkillTag(mod = null) {
  if (!mod || typeof mod !== 'object') return 'spotlight:general';
  if (mod.skillTag && typeof mod.skillTag === 'string') return mod.skillTag.trim().toLowerCase();
  const artic = resolveArticulatoryProfile(mod);
  if (artic) return artic.skillTag;
  const cat = String(mod.category || 'custom').toLowerCase().replace(/[^a-z0-9]+/g, '') || 'custom';
  const slug = String(mod.atomicCode || mod.title || mod.id || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28) || 'item';
  return `${cat}:${slug}`;
}

/**
 * 4-parameter Bayesian Knowledge Tracing update with bounded slip/guess
 * and 48-hour spaced cooldown anti-absorption guard.
 */
export function updateBktSkill(prev = null, isCorrect = true, nowMs = Date.now(), overrides = {}) {
  const pL0 = clamp(Number(overrides.pL0 ?? BKT_DEFAULTS.pL0), 0.01, 0.50);
  const pT = clamp(Number(overrides.pT ?? BKT_DEFAULTS.pT), 0.05, 0.45);
  const pG = clamp(Number(overrides.pG ?? BKT_DEFAULTS.pG), 0.01, 0.30);
  const pS = clamp(Number(overrides.pS ?? BKT_DEFAULTS.pS), 0.01, 0.30);
  const remTh = clamp(Number(overrides.remediationThreshold ?? BKT_DEFAULTS.remediationThreshold), 0.30, 0.75);
  const gradTh = clamp(Number(overrides.graduationThreshold ?? BKT_DEFAULTS.graduationThreshold), 0.75, 0.98);
  const cooldownMs = Math.max(1, Number(overrides.cooldownHours ?? BKT_DEFAULTS.cooldownHours)) * 3600 * 1000;

  const priorL = clamp(Number(prev?.pL ?? pL0), 0.001, 0.995);
  let postL;
  if (isCorrect) {
    const num = priorL * (1 - pS);
    const den = num + (1 - priorL) * pG;
    postL = den > 0 ? num / den : priorL;
  } else {
    const num = priorL * pS;
    const den = num + (1 - priorL) * (1 - pG);
    postL = den > 0 ? num / den : priorL;
  }

  const nextL = clamp(postL + (1 - postL) * pT, 0.01, 0.985);
  const attempts = Number(prev?.attempts || 0) + 1;
  const misses = Number(prev?.misses || 0) + (isCorrect ? 0 : 1);
  const streak = isCorrect ? Number(prev?.streak || 0) + 1 : 0;
  const ts = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();

  let status = 'active';
  let cooldownUntilTs = Number(prev?.cooldownUntilTs || 0);
  if (!isCorrect && (nextL < remTh || misses >= 2)) {
    status = 'needs_remediation';
    cooldownUntilTs = 0;
  } else if (nextL < remTh) {
    status = 'needs_remediation';
  } else if (nextL >= gradTh) {
    if (prev?.status === 'cooldown' && ts >= Number(prev?.cooldownUntilTs || 0) && isCorrect) {
      status = 'mastered';
      cooldownUntilTs = 0;
    } else {
      status = 'cooldown';
      cooldownUntilTs = ts + cooldownMs;
    }
  }

  return {
    pL: round4(nextL),
    attempts,
    misses,
    streak,
    lastSeenTs: ts,
    cooldownUntilTs,
    status
  };
}

export function recordBktSpotlightOutcome(store = null, skillTag = '', isCorrect = true, nowMs = Date.now()) {
  const safeStore = store && typeof store === 'object' ? { ...store } : {};
  const tag = String(skillTag || '').trim().toLowerCase();
  if (!tag) return safeStore;
  safeStore[tag] = updateBktSkill(safeStore[tag] || null, Boolean(isCorrect), nowMs);
  return safeStore;
}

export function formatBktPill(record = null) {
  if (!record || !Number.isFinite(record.pL)) {
    return { text: 'BKT New · Baseline 25%', tone: 'neutral' };
  }
  const pct = Math.round(clamp(record.pL, 0, 1) * 100);
  if (record.status === 'needs_remediation') return { text: `BKT ${pct}% · Remediation`, tone: 'warn' };
  if (record.status === 'mastered') return { text: `BKT ${pct}% · Verified`, tone: 'good' };
  if (record.status === 'cooldown') return { text: `BKT ${pct}% · 48h Check`, tone: 'good' };
  return { text: `BKT ${pct}% · Building`, tone: 'neutral' };
}

/**
 * Synthesizes up to 2 compact 1-card Focus Spotlight micro-remediation modules
 * for skills currently in `needs_remediation` (not already queued in the pack).
 */
export function buildBktRemediationModules(store = null, existingModules = [], maxSlots = 2) {
  if (!store || typeof store !== 'object') return [];
  const existingTags = new Set((Array.isArray(existingModules) ? existingModules : []).map(m => deriveSkillTag(m)));
  const candidates = Object.entries(store)
    .filter(([tag, rec]) => rec && rec.status === 'needs_remediation' && !existingTags.has(tag))
    .sort((a, b) => Number(a[1].pL || 0) - Number(b[1].pL || 0))
    .slice(0, Math.max(0, maxSlots));

  return candidates.map(([tag, rec], idx) => {
    const prof = resolveArticulatoryProfile(tag);
    if (prof) {
      return {
        id: `bkt_rem_${prof.id}_${idx + 1}`,
        packId: 'bkt-auto',
        title: `Auto-Remediation: ${prof.title}`,
        category: 'pronunciation',
        badgeLabel: 'BKT REMEDIATION',
        skillTag: tag,
        cueEn: prof.targetCue,
        examples: prof.examples.map(ex => ({ text: ex, note: prof.contrastCue })),
        audioText: prof.examples[0] || prof.title,
        atomicCode: `BKT-${prof.id.toUpperCase()}`,
        sideBySideSurgery: {
          original: prof.contrastCue,
          upgraded: prof.targetCue,
          fixCue: `BKT mastery ${Math.round(rec.pL * 100)}% — drill contrast slowly before speeding up.`
        },
        quickCheck: null,
        linkToCompanion: false
      };
    }
    return {
      id: `bkt_rem_${idx + 1}`,
      packId: 'bkt-auto',
      title: `Auto-Remediation: ${tag.replace(/[:_-]+/g, ' ')}`,
      category: 'custom',
      badgeLabel: 'BKT REMEDIATION',
      skillTag: tag,
      cueEn: `Mastery is currently ${Math.round(rec.pL * 100)}%. Review this recurring slip slowly before continuing.`,
      examples: [],
      audioText: '',
      atomicCode: `BKT-${idx + 1}`,
      sideBySideSurgery: null,
      quickCheck: null,
      linkToCompanion: false
    };
  });
}

/**
 * Generates an offline, zero-dependency sagittal vocal-tract SVG cue diagram
 * with Day/Night CSS custom-property theming.
 */
export function buildArticulatoryCueSvg(profile = null) {
  if (!profile) return '';
  const fp = profile.focusPoint || { x: 110, y: 84, label: 'Articulator Focus' };
  const voiceWave = profile.voiced
    ? '<path d="M 186 122 q 4 -4 8 0 t 8 0 t 8 0" fill="none" stroke="var(--yd-artic-accent, #0ea5e9)" stroke-width="2" stroke-linecap="round"/><text x="184" y="140" font-size="8.5" font-weight="600" fill="var(--yd-artic-accent, #0ea5e9)">Voiced</text>'
    : '<line x1="186" y1="122" x2="210" y2="122" stroke="var(--yd-artic-muted, #94a3b8)" stroke-width="1.8" stroke-dasharray="3 3"/><text x="182" y="140" font-size="8.5" font-weight="600" fill="var(--yd-artic-muted, #94a3b8)">Voiceless</text>';

  const aria = `Sagittal vocal tract cue for ${profile.title}: ${fp.label}`;
  return [
    `<svg class="yd-artic-svg" viewBox="0 0 260 150" width="260" height="150" role="img" aria-label="${aria}">`,
    // Palate & upper vocal tract contour
    '<path d="M 48 64 Q 60 56 76 58 Q 112 42 154 52 Q 186 60 198 118" fill="none" stroke="var(--yd-artic-line, #64748b)" stroke-width="2.2" stroke-linecap="round"/>',
    // Upper teeth
    '<path d="M 62 60 L 66 74 L 72 72 L 70 59" fill="var(--yd-artic-tooth, #e2e8f0)" stroke="var(--yd-artic-line, #64748b)" stroke-width="1.4"/>',
    // Lower lip & jaw floor
    '<path d="M 48 92 Q 62 84 72 92 L 76 116 Q 124 126 178 130" fill="none" stroke="var(--yd-artic-line, #64748b)" stroke-width="2" stroke-linecap="round"/>',
    // Tongue contour
    `<path d="${profile.tonguePath}" fill="var(--yd-artic-tongue-fill, rgba(244,114,182,0.22))" stroke="var(--yd-artic-tongue, #ec4899)" stroke-width="2.4" stroke-linecap="round"/>`,
    // Focus hotspot
    `<circle cx="${fp.x}" cy="${fp.y}" r="8" fill="var(--yd-artic-accent-fill, rgba(14,165,233,0.22))" stroke="var(--yd-artic-accent, #0ea5e9)" stroke-width="2"/>`,
    `<circle cx="${fp.x}" cy="${fp.y}" r="2.6" fill="var(--yd-artic-accent, #0ea5e9)"/>`,
    // Callout label
    `<text x="16" y="22" font-size="9.5" font-weight="700" fill="var(--yd-artic-label, currentColor)">${profile.title}</text>`,
    `<text x="16" y="36" font-size="8.5" fill="var(--yd-artic-accent, #0ea5e9)">Focus: ${fp.label}</text>`,
    voiceWave,
    '</svg>'
  ].join('');
}

export function summarizeBktSpotlightEvidence(store = null) {
  if (!store || typeof store !== 'object') return null;
  const entries = Object.entries(store).filter(([, rec]) => rec && Number.isFinite(rec.pL));
  if (!entries.length) return null;
  let sumL = 0;
  let remediationCount = 0;
  let cooldownCount = 0;
  let masteredCount = 0;
  for (const [, rec] of entries) {
    sumL += Number(rec.pL || 0);
    if (rec.status === 'needs_remediation') remediationCount += 1;
    else if (rec.status === 'cooldown') cooldownCount += 1;
    else if (rec.status === 'mastered') masteredCount += 1;
  }
  const weakestSkills = entries
    .slice()
    .sort((a, b) => Number(a[1].pL) - Number(b[1].pL))
    .slice(0, 3)
    .map(([tag, rec]) => `${tag} (${Math.round(rec.pL * 100)}%)`);

  return {
    version: BKT_SPOTLIGHT_VERSION,
    trackedSkills: entries.length,
    remediationCount,
    cooldownCount,
    masteredCount,
    avgMasteryPct: Math.round((sumL / entries.length) * 100),
    weakestSkills
  };
}
