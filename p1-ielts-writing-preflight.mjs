// p1-ielts-writing-preflight.mjs — v22.6.7
// Pure-additive offline Band 7.5 IELTS Writing Pre-Flight Checker tailored to Caleb's real slips.

export const CONTRACTIONS_MAP = Object.freeze({
  "can't": 'cannot',
  "won't": 'will not',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "wouldn't": 'would not',
  "couldn't": 'could not',
  "shouldn't": 'should not',
  "it's": 'it is',
  "it'll": 'it will',
  "they've": 'they have',
  "they're": 'they are',
  "we're": 'we are',
  "i'm": 'I am',
  "could've": 'could have',
  "would've": 'would have',
  "should've": 'should have',
});

export const PERSONAL_SLIP_RULES = Object.freeze([
  { id: 'spell_beneficial', re: /\b(?:beneficail|benificial)\b/gi, fix: 'beneficial', category: 'spelling' },
  { id: 'spell_autonomously', re: /\bautonamously\b/gi, fix: 'autonomously', category: 'spelling' },
  { id: 'spell_structured', re: /\bstructed\b/gi, fix: 'structured', category: 'spelling' },
  { id: 'spell_flexible', re: /\bflexiable\b/gi, fix: 'flexible', category: 'spelling' },
  { id: 'spell_deputies', re: /\b(?:duputies|deputias)\b/gi, fix: 'deputies', category: 'spelling' },
  { id: 'spell_wrinkled', re: /\bwrincled\b/gi, fix: 'wrinkled', category: 'spelling' },
  { id: 'spell_excessively', re: /\bexessively\b/gi, fix: 'excessively', category: 'spelling' },
  { id: 'colloc_deprived_of', re: /\bdeprived\s+from\b/gi, fix: 'deprived of', category: 'collocation' },
  { id: 'colloc_counterproductive_to', re: /\bcounterproductive\s+for\b/gi, fix: 'counterproductive to', category: 'collocation' },
  { id: 'colloc_discuss_no_about', re: /\bdiscuss(?:ed|ing)?\s+about\b/gi, fix: 'discuss (no "about")', category: 'collocation' },
  { id: 'colloc_scroll_through', re: /\bscroll(?:ing|ed)?\s+on\s+(?:my|our|their|the)\s+phone\b/gi, fix: 'scrolling through ... phone', category: 'collocation' },
  { id: 'colloc_try_not_to', re: /\btry\s+to\s+not\b/gi, fix: 'try not to', category: 'grammar' },
  { id: 'colloc_follow_lesson', re: /\blisten\s+to\s+class\b/gi, fix: 'follow the lesson / pay attention in class', category: 'collocation' },
  { id: 'colloc_impose_restrictions', re: /\bset\s+up\s+limitation(?:s)?\s+about\b/gi, fix: 'impose restrictions on', category: 'collocation' },
  { id: 'register_casual_honestly', re: /\bhonestly\b/gi, fix: 'genuinely (or omit casual filler)', category: 'register' },
  // v22.6.2: Dec 2026 Stream B V6.3 Top 3 Writing/Collocation/Spelling Defense
  { id: 'colloc_conduct_research', re: /\b(?:make|made|making)\s+(?:a\s+)?research\b/gi, fix: 'conduct / do research', category: 'collocation' },
  { id: 'colloc_hit_plateau', re: /\b(?:meet|met|meeting)\s+a\s+plateau\b/gi, fix: 'hit a plateau', category: 'collocation' },
  { id: 'colloc_reform_system', re: /\bmitigate\s+the\s+system\b/gi, fix: 'reform the system', category: 'collocation' },
  { id: 'grammar_talk_positively', re: /\b(?:talk|speak|speaking|talking)\s+more\s+positive\b/gi, fix: 'talk/speak more positively', category: 'grammar' },
  { id: 'grammar_even_during_redundancy', re: /\beven\s+when\s+it\s+is\s+during\b/gi, fix: 'even during (remove redundant "when it is")', category: 'grammar' },
  { id: 'spell_ascertain', re: /\b(?:asertain|assretain|ascertian)\b/gi, fix: 'ascertain (sc, not ss)', category: 'spelling' },
  { id: 'grammar_everyday_adverb', re: /\b(?:practice|study|work|read|listen|exercise|commute)\s+everyday\b/gi, fix: 'every day (two words as adverb)', category: 'grammar' },
  // v22.6.7: 2026-12-21 Stream B V6.3 Real Writing/Spelling/Grammar Traps
  { id: 'grammar_spread_irregular', re: /\bspreaded\b/gi, fix: 'spread (irregular verb: spread-spread-spread)', category: 'grammar' },
  { id: 'spell_conveniently', re: /\bcoviniently\b/gi, fix: 'conveniently', category: 'spelling' },
  { id: 'spell_rumors', re: /\bromurs?\b/gi, fix: 'rumor / rumors', category: 'spelling' },
  { id: 'spell_competition', re: /\bcompetation\b/gi, fix: 'competition', category: 'spelling' },
  { id: 'spell_passenger', re: /\bpassagers?\b/gi, fix: 'passenger / passengers', category: 'spelling' },
  { id: 'colloc_lasting_recall', re: /\blasted\s+(?:recall|memory)\b/gi, fix: 'lasting recall / lasting memory', category: 'collocation' },
  { id: 'grammar_wanted_to_join', re: /\bwanted\s+joined\b/gi, fix: 'wanted to join', category: 'grammar' },
  { id: 'register_good_useful_things', re: /\bgood\s+useful\s+things\b/gi, fix: 'valuable / practical learning resources', category: 'register' },
  // v22.6.7: 2026-12-22 Stream B P1-P4 & 2026-12-23 R193 Audio Real Slips
  { id: 'spell_belief', re: /\bbelif\b/gi, fix: 'belief', category: 'spelling' },
  { id: 'colloc_unwind_from', re: /\brewind\s+from\b/gi, fix: 'unwind from', category: 'collocation' },
  { id: 'colloc_from_my_perspective', re: /\bin\s+my\s+perspective\b/gi, fix: 'from my perspective', category: 'collocation' },
  { id: 'grammar_most_people', re: /\bmost\s+of\s+people\b/gi, fix: 'most people (drop "of")', category: 'grammar' },
  { id: 'grammar_toward_no_to', re: /\btowards?\s+to\b/gi, fix: 'toward / towards (never + "to")', category: 'grammar' },
  { id: 'colloc_develop_habit', re: /\b(?:grew|grow|growing)\s+up\s+a\s+habit\b/gi, fix: 'develop / form a habit', category: 'collocation' },
  { id: 'grammar_condense_verb', re: /\bafter\s+the\s+condense\b/gi, fix: 'once moisture/clouds condensed (verb, not noun)', category: 'grammar' },
  { id: 'grammar_impede_double_neg', re: /\bimpeded\b[^.!?]{0,40}\bnot\s+to\b/gi, fix: 'impeded ... from + -ing (avoid double negation)', category: 'grammar' },
  // v22.10.2: 2026-12-28 Weekly Defense (R192-R194, SP_WEB_02 & Vlog real slips)
  { id: 'spell_capacity', re: /\bcopacity\b/gi, fix: 'capacity', category: 'spelling' },
  { id: 'colloc_crazy_how_fast', re: /\bcrazy\s+about\s+how\s+fast\b/gi, fix: 'crazy how fast (drop "about")', category: 'collocation' },
  { id: 'colloc_on_christmas_day', re: /\bon\s+the\s+christmas\s+day\b/gi, fix: 'on Christmas Day (drop "the")', category: 'collocation' },
  { id: 'grammar_every_time_when', re: /\bevery\s+time\s+when\b/gi, fix: 'every time (drop redundant "when")', category: 'grammar' },
  { id: 'colloc_catch_the_flu', re: /\b(?:catch|caught|catching)\s+a\s+flu\b/gi, fix: 'catch the flu (vs. catch a cold)', category: 'collocation' },
  { id: 'grammar_so_many_fat', re: /\bso\s+many\s+fat\b/gi, fix: 'so much fat (uncountable noun)', category: 'grammar' },
  { id: 'grammar_plural_sva_things', re: /\bthings\s+has\b/gi, fix: 'things have (plural subject-verb agreement)', category: 'grammar' },
  { id: 'grammar_plural_sva_pronouns', re: /\bpronouns\s+is\b/gi, fix: 'pronouns are (plural subject-verb agreement)', category: 'grammar' },
  { id: 'grammar_missing_that_everything', re: /\beverything\s+happened\s+(?:to|in|at|on|during)\b/gi, fix: 'everything that happened ... (keep relative pronoun "that")', category: 'grammar' },
]);

export function countWords(text = '') {
  const tokens = String(text || '').trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
  return tokens ? tokens.length : 0;
}

export function runIeltsBand75Preflight(text = '', options = {}) {
  const raw = String(text || '');
  const minWords = Number.isFinite(options.minWords) ? options.minWords : 140;
  const maxWords = Number.isFinite(options.maxWords) ? options.maxWords : 170;
  const wordCount = countWords(raw);
  const issues = [];

  // 1. Zero-Contractions Academic Guard
  const contractionRe = /\b([A-Za-z]+['’](?:t|re|ve|ll|m|s))\b/gi;
  let m;
  while ((m = contractionRe.exec(raw)) !== null) {
    const key = m[1].replace('’', "'").toLowerCase();
    if (Object.prototype.hasOwnProperty.call(CONTRACTIONS_MAP, key)) {
      issues.push({
        type: 'contraction',
        found: m[1],
        suggestion: CONTRACTIONS_MAP[key],
      });
    }
  }

  // 2. Comma-Splice Guard (", however," / ", therefore," after a clause)
  const spliceRe = /,\s*(however|therefore|moreover|furthermore)\s*,/gi;
  while ((m = spliceRe.exec(raw)) !== null) {
    issues.push({
      type: 'comma_splice',
      found: m[0].trim(),
      suggestion: `; ${m[1].toLowerCase()},`,
    });
  }

  // 3. Personal Recurring Spelling / Collocation / Register Watchlist
  for (const rule of PERSONAL_SLIP_RULES) {
    rule.re.lastIndex = 0;
    while ((m = rule.re.exec(raw)) !== null) {
      issues.push({
        type: rule.category,
        ruleId: rule.id,
        found: m[0],
        suggestion: rule.fix,
      });
    }
  }

  const inWordRange = wordCount >= minWords && wordCount <= maxWords;
  return {
    passed: issues.length === 0,
    wordCount,
    targetRange: [minWords, maxWords],
    inWordRange,
    issueCount: issues.length,
    issues,
  };
}
