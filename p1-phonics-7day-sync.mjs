/**
 * YanDao Cultivation Palace — 7-Day Pure English Phonics Decoding Sync Module (v20.8.39)
 * 100% Native English Pure Phonics (Zero IPA-chart fluff): 6 Syllable Types, Phonograms,
 * Vowel Teams, R-Controlled, Spelling-to-Sound Rules, Syllable Division, and Word Stress.
 */

export const PHONICS_7DAY_NOTEBOOK_URL = 'https://notebook.google.com/notebook/367c1d53-c8fd-47ac-a7f7-c97ced49eea1';
export const PHONICS_7DAY_STORAGE_KEY = 'yandao_phonics_7day_sync_v1';

export const PHONICS_DAY1_VOWEL_CONTRASTS = [
  {
    id: 'short-a-vs-e',
    label: 'Short A /æ/ vs Short E /ɛ/',
    cue: 'Short A: drop jaw ~2 fingers & pull corners wide; Short E: relaxed ~1 finger opening.',
    pairs: [
      ['bat', 'bet'],
      ['bad', 'bed'],
      ['man', 'men'],
    ],
  },
  {
    id: 'short-o-vs-u',
    label: 'Short O /ɑː/ vs Short U /ʌ/',
    cue: 'Short O: drop jaw wide open (octopus); Short U: jaw barely moves, quick relaxed push (bus).',
    pairs: [
      ['hot', 'hut'],
      ['lock', 'luck'],
      ['not', 'nut'],
    ],
  },
];

export const PHONICS_DAYS1TO3_CHEAT_SHEET = [
  {
    id: 'vt-long',
    label: 'Bucket 1 · Long Vowel Teams (First Letter Says Name)',
    cue: 'ai/ay (/eɪ/ rain · stay) · ee/ea (/iː/ feet · meal) · oa/ow (/oʊ/ boat · snow) · ie (/aɪ/ pie).',
  },
  {
    id: 'vt-diphthongs',
    label: 'Bucket 2 · Diphthongs (2 New Gliding Sounds)',
    cue: 'oi/oy (/ɔɪ/ hoist · boy) · ou/ow (/aʊ/ loud · scowl) — never force first-vowel-long here.',
  },
  {
    id: 'vt-double-o',
    label: 'Bucket 3 · Double-O & R-Controlled',
    cue: 'oo (/uː/ cool · gloom, /ʊ/ good) · Bossy R: ar/er/ir/or/ur (twirl · chirp · stern).',
  },
  {
    id: 'cut-3step',
    label: '3-Step Syllable Cut Rule (Count Consonants Between Vowels)',
    cue: '1C → V|CV (pa|per) · 2C → VC|CV (rain|bow · oat|meal) · 3C → VC|CCV keep blend (ham|ster · lob|ster) · C-le (ma|ple · ta|ble).',
  },
];

export const PHONICS_7DAY_PLAN = [
  {
    day: 1,
    id: 'phonics-7d-d1',
    title: 'The 6 Syllable Types (Core Phonics Engine)',
    duration: '~24m',
    focus: 'Closed, Open, Silent-E (VCe), R-Controlled, Vowel Teams, and Consonant-LE.',
    notebookSources: ['Master Reading: The 6 Syllable Types (Science of Reading)'],
    videos: [
      { label: '6 Syllable Types (24m)', url: 'https://www.youtube.com/watch?v=-Xi3Xs4BMDA' }
    ],
    blindQuizPrompt: 'Based ONLY on Day 1 (The 6 Syllable Types), give me 10 unfamiliar English words to classify by syllable type and decode aloud. Do NOT teach IPA symbols — I already know IPA. Only grade my syllable type & decoding after I reply.'
  },
  {
    day: 2,
    id: 'phonics-7d-d2',
    title: 'Multi-Letter Phonograms & Vowel/Syllable Rules',
    duration: '~17m',
    focus: 'Logic of English multi-letter phonograms + single/multi-letter vowel & syllable rules.',
    notebookSources: [
      'Multi-letter Phonogram Sounds #logicofenglish #scienceofreading #phonograms',
      'Vowels, Syllables, and New Rules'
    ],
    videos: [
      { label: 'Multi-Letter Phonograms (6m)', url: 'https://www.youtube.com/watch?v=R_gaz30Ucwo' },
      { label: 'Vowels & Syllable Rules (11m)', url: 'https://www.youtube.com/watch?v=26UtHM058Ss' }
    ],
    blindQuizPrompt: 'Based ONLY on Day 2 (Logic of English phonograms & vowel rules), give me 10 unfamiliar English words containing multi-letter phonograms to decode on sight. No IPA tutorials; grade my letter-pattern decoding after I reply.'
  },
  {
    day: 3,
    id: 'phonics-7d-d3',
    title: 'Vowel Teams & R-Controlled Syllables',
    duration: '~12m',
    focus: 'Decode ai/ea/oa/ou/oo vowel teams and ar/er/ir/or/ur R-controlled syllables automatically.',
    notebookSources: [
      'Vowel Team Syllables {Syllable Types}',
      'R-controlled Syllables {Syllable Types}'
    ],
    videos: [
      { label: 'Vowel Teams (6m)', url: 'https://www.youtube.com/watch?v=U2-Ljspk2vo' },
      { label: 'R-Controlled (6m)', url: 'https://www.youtube.com/watch?v=OsBN2CXaDGI' }
    ],
    blindQuizPrompt: 'Based ONLY on Day 3 (Vowel Teams & R-Controlled Syllables), give me 10 unfamiliar English words mixing vowel teams and R-controlled patterns to decode aloud. Wait for my reply before giving answers.'
  },
  {
    day: 4,
    id: 'phonics-7d-d4',
    title: 'Core Phonics & Spelling-to-Sound Rules (Magic E & Exceptions)',
    duration: '~36m',
    focus: 'Magic E, CVC doubling, consonant+y, drop-e, and why English spelling predicts pronunciation.',
    notebookSources: [
      '3 Phonics Rules Every Teacher Needs to Know',
      '5 spelling rules (and exceptions) to improve your English'
    ],
    videos: [
      { label: '3 Essential Phonics Rules (14m)', url: 'https://www.youtube.com/watch?v=ItvKS-zCyiw' },
      { label: '5 Spelling Rules & Magic E (22m)', url: 'https://www.youtube.com/watch?v=esvAfv1W7x8' }
    ],
    blindQuizPrompt: 'Based ONLY on Day 4 (Phonics & Spelling Rules), give me 10 unfamiliar English words testing Magic E, doubling, and spelling-to-sound rules. Wait for my reply before grading which rule applies.'
  },
  {
    day: 5,
    id: 'phonics-7d-d5',
    title: 'Syllable Division Rules: Chunking Any Long Word',
    duration: '~24m',
    focus: 'Master VC/CV, V/CV, VC/V, and Consonant-LE division cuts to chop 3–5 syllable words on sight.',
    notebookSources: [
      'The 4 Must-Know Syllable Division Rules for Teaching Reading',
      'Syllable Division | Learn the six rules of syllables | Chunking words | Learn to Read'
    ],
    videos: [
      { label: '4 Division Rules (14m)', url: 'https://www.youtube.com/watch?v=6JOPbbZwzbE' },
      { label: '6 Chunking Rules (10m)', url: 'https://www.youtube.com/watch?v=8NYeMoz9pjI' }
    ],
    blindQuizPrompt: 'Based ONLY on Day 5 (Syllable Division Rules), give me 10 unfamiliar 2–4 syllable English words to divide into syllables and decode aloud. Wait for my reply before showing the division cuts.'
  },
  {
    day: 6,
    id: 'phonics-7d-d6',
    title: 'Deep Dive: Syllable Patterns, Soft C/G & Multi-Syllable Decoding',
    duration: '~33m',
    focus: 'Lock in all 6 patterns + 6 division rules + Soft C/G + Schwa in multi-syllable decoding.',
    notebookSources: ['Syllable Patterns and Syllable Division with Dr. Maria Murray | The Reading League'],
    videos: [
      { label: 'Reading League Deep Dive (33m)', url: 'https://www.youtube.com/watch?v=nCFOQ5uxOmw' }
    ],
    blindQuizPrompt: 'Based ONLY on Day 6 (Reading League Deep Dive), give me 10 unfamiliar multi-syllable words featuring Soft C/G, Schwa, and mixed syllable types to chunk and decode aloud. Wait for my reply before grading.'
  },
  {
    day: 7,
    id: 'phonics-7d-d7',
    title: 'Multi-Syllable Word Stress & Vowel Reduction in Real Reading',
    duration: '~14m',
    focus: 'Predict primary stress and unstressed vowel reduction so long decoded words sound natural.',
    notebookSources: ['Syllables and Word Stress - English Pronunciation Lesson'],
    videos: [
      { label: 'Oxford Word Stress (14m)', url: 'https://www.youtube.com/watch?v=Vu6UVwkUgzc' }
    ],
    blindQuizPrompt: 'Using ALL Pure Phonics sources in this notebook, give me a 15-word sight-decoding challenge (3–4 syllable words testing syllable division, vowel teams, R-controlled, Soft C/G, and primary stress). Wait for my reply before grading.'
  }
];

function safeStorage(storage) {
  if (storage) return storage;
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

export function loadPhonics7DayState(storage) {
  const st = safeStorage(storage);
  if (!st) return { doneIds: [], collapsed: false };
  try {
    const raw = st.getItem(PHONICS_7DAY_STORAGE_KEY);
    if (!raw) return { doneIds: [], collapsed: false };
    const parsed = JSON.parse(raw);
    const doneIds = Array.isArray(parsed?.doneIds)
      ? parsed.doneIds.filter(id => PHONICS_7DAY_PLAN.some(d => d.id === id))
      : [];
    return { doneIds: [...new Set(doneIds)], collapsed: Boolean(parsed?.collapsed) };
  } catch {
    return { doneIds: [], collapsed: false };
  }
}

export function savePhonics7DayState(nextState, storage) {
  const st = safeStorage(storage);
  if (!st) return;
  try {
    st.setItem(PHONICS_7DAY_STORAGE_KEY, JSON.stringify({
      doneIds: Array.isArray(nextState?.doneIds) ? [...new Set(nextState.doneIds)] : [],
      collapsed: Boolean(nextState?.collapsed),
      updatedAt: new Date().toISOString()
    }));
  } catch {}
}

export function togglePhonics7DayDone(dayId, storage) {
  const cur = loadPhonics7DayState(storage);
  const exists = cur.doneIds.includes(dayId);
  const doneIds = exists ? cur.doneIds.filter(id => id !== dayId) : [...cur.doneIds, dayId];
  const next = { ...cur, doneIds };
  savePhonics7DayState(next, storage);
  return next;
}

export function summarizePhonics7Day(state) {
  const doneSet = new Set(Array.isArray(state?.doneIds) ? state.doneIds : []);
  const total = PHONICS_7DAY_PLAN.length;
  const doneCount = PHONICS_7DAY_PLAN.filter(d => doneSet.has(d.id)).length;
  const nextDay = PHONICS_7DAY_PLAN.find(d => !doneSet.has(d.id)) || PHONICS_7DAY_PLAN[total - 1];
  return {
    total,
    doneCount,
    pct: total ? Math.round((doneCount / total) * 100) : 0,
    completedAll: doneCount >= total,
    nextDay
  };
}

export function createPhonics7DaySyncCard({ onNotify, onCopyFallback, storage } = {}) {
  const card = document.createElement('section');
  card.className = 'card phonics-7day-sync-card';
  const notifyFn = typeof onNotify === 'function' ? onNotify : () => {};
  const copyFallbackFn = typeof onCopyFallback === 'function' ? onCopyFallback : null;

  const renderInner = () => {
    card.innerHTML = '';
    const state = loadPhonics7DayState(storage);
    const sum = summarizePhonics7Day(state);

    const head = document.createElement('div');
    head.className = 'phonics-7day-head';

    const titleWrap = document.createElement('div');
    const eyebrow = document.createElement('div');
    eyebrow.className = 'eyebrow';
    eyebrow.textContent = 'NOTEBOOKLM × YANDAO · PURE ENGLISH PHONICS (NO IPA)';
    const h2 = document.createElement('h2');
    h2.className = 'phonics-7day-title';
    h2.textContent = sum.completedAll
      ? '🎉 7-Day Pure Phonics Complete · 2-Month Sight-Reading Mode'
      : `Today: Day ${sum.nextDay.day} · ${sum.nextDay.title}`;
    const meta = document.createElement('div');
    meta.className = 'tiny subtle';
    meta.textContent = `Progress: ${sum.doneCount}/${sum.total} days (${sum.pct}%) · Pure English phonics & syllable chunking (no IPA)—blind-spell in NotebookLM first, then practice aloud below.`;
    titleWrap.append(eyebrow, h2, meta);

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn ghost small-btn';
    toggleBtn.textContent = state.collapsed ? 'Expand 7-Day Plan' : 'Collapse Plan';
    toggleBtn.addEventListener('click', () => {
      savePhonics7DayState({ ...state, collapsed: !state.collapsed }, storage);
      renderInner();
    });

    head.append(titleWrap, toggleBtn);
    card.append(head);

    const actions = document.createElement('div');
    actions.className = 'phonics-7day-actions';

    const nbLink = document.createElement('a');
    nbLink.className = 'btn primary small-btn';
    nbLink.href = PHONICS_7DAY_NOTEBOOK_URL;
    nbLink.target = '_blank';
    nbLink.rel = 'noopener noreferrer';
    nbLink.textContent = '📓 Open Pure Phonics Notebook';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'btn secondary small-btn';
    copyBtn.textContent = `📋 Copy Day ${sum.nextDay.day} Decoding Prompt`;
    copyBtn.addEventListener('click', async () => {
      try {
        if (navigator?.clipboard?.writeText) {
          await navigator.clipboard.writeText(sum.nextDay.blindQuizPrompt);
          notifyFn(`Copied Day ${sum.nextDay.day} Pure Phonics prompt — paste into NotebookLM Chat.`);
        } else if (copyFallbackFn) {
          copyFallbackFn(sum.nextDay.blindQuizPrompt);
        } else {
          notifyFn(sum.nextDay.blindQuizPrompt);
        }
      } catch {
        if (copyFallbackFn) copyFallbackFn(sum.nextDay.blindQuizPrompt);
        else notifyFn(sum.nextDay.blindQuizPrompt);
      }
    });

    actions.append(nbLink, copyBtn);
    card.append(actions);

    const contrastDetails = document.createElement('details');
    contrastDetails.className = 'phonics-contrast-details';
    const contrastSum = document.createElement('summary');
    contrastSum.textContent = '🎯 Day 1 Short-Vowel Contrasts (A/E & O/U)';
    contrastDetails.append(contrastSum);
    for (const grp of PHONICS_DAY1_VOWEL_CONTRASTS) {
      const box = document.createElement('div');
      box.className = 'phonics-contrast-group';
      const lbl = document.createElement('div');
      lbl.className = 'phonics-contrast-label';
      lbl.textContent = `${grp.label} — ${grp.pairs.map(([a, b]) => `${a} / ${b}`).join(' · ')}`;
      const cue = document.createElement('div');
      cue.className = 'tiny subtle';
      cue.textContent = grp.cue;
      box.append(lbl, cue);
      contrastDetails.append(box);
    }
    card.append(contrastDetails);

    const cheatDetails = document.createElement('details');
    cheatDetails.className = 'phonics-contrast-details phonics-cheat-details';
    const cheatSum = document.createElement('summary');
    cheatSum.textContent = '⚡ Days 1–3 Cheat Sheet (3 Vowel Team Buckets & 3-Step Cuts)';
    cheatDetails.append(cheatSum);
    for (const sec of PHONICS_DAYS1TO3_CHEAT_SHEET) {
      const box = document.createElement('div');
      box.className = 'phonics-contrast-group';
      const lbl = document.createElement('div');
      lbl.className = 'phonics-contrast-label';
      lbl.textContent = sec.label;
      const cue = document.createElement('div');
      cue.className = 'tiny subtle';
      cue.textContent = sec.cue;
      box.append(lbl, cue);
      cheatDetails.append(box);
    }
    card.append(cheatDetails);

    if (state.collapsed) return;

    const list = document.createElement('div');
    list.className = 'phonics-7day-list';
    for (const item of PHONICS_7DAY_PLAN) {
      const isDone = state.doneIds.includes(item.id);
      const isCurrent = !sum.completedAll && sum.nextDay.id === item.id;
      const row = document.createElement('div');
      row.className = `phonics-7day-row${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`;

      const checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'phonics-7day-check';
      checkBtn.setAttribute('aria-pressed', String(isDone));
      checkBtn.textContent = isDone ? '✅' : '⬜';
      checkBtn.addEventListener('click', () => {
        const next = togglePhonics7DayDone(item.id, storage);
        const doneNow = next.doneIds.includes(item.id);
        notifyFn(doneNow ? `Checked off Day ${item.day}: ${item.title}` : `Unchecked Day ${item.day}`);
        renderInner();
      });

      const body = document.createElement('div');
      body.className = 'phonics-7day-body';
      const rowTitle = document.createElement('div');
      rowTitle.className = 'phonics-7day-row-title';
      rowTitle.textContent = `Day ${item.day} · ${item.title} (${item.duration})`;
      const rowDesc = document.createElement('div');
      rowDesc.className = 'tiny subtle';
      rowDesc.textContent = item.focus;

      const links = document.createElement('div');
      links.className = 'phonics-7day-links';
      for (const v of item.videos) {
        const a = document.createElement('a');
        a.className = 'phonics-7day-video-pill';
        a.href = v.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = `▶ ${v.label}`;
        links.append(a);
      }

      body.append(rowTitle, rowDesc, links);
      row.append(checkBtn, body);
      list.append(row);
    }
    card.append(list);
  };

  renderInner();
  return card;
}
