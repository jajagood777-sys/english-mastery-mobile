/**
 * YanDao Cultivation Palace — Adaptive Paper-Companion Lab (v20.6.1)
 * Schema-driven companion engine that lives directly inside the website (zero ZIP import needed)
 * with IPA-exact Kokoro audio, 5 evidence-based review modes (Bidirectional GPC Flash,
 * Word Chains, 4-Talker HVPT Minimal-Pair Listening, Cross-Day Error Bank + Connected Text,
 * Unscripted 60s Micro-Demo + A/B Recording), and unified Battle Report export.
 */

const D01_AUDIO = './assets/companion/phonics-d01';

export const PHONICS_DAY_01_MODULE = {
  id: 'phonics-day-01',
  homeLabel: '📄 Companion · Phonics Day 1',
  shortTitle: 'Phonics Day 01',
  badge: 'PAPER COMPANION · PHONICS DAY 01',
  title: 'Phonics Day 01 · Paper Companion',
  paperRef: 'Print Sheet: 04_Phonics_Day01-10_Expanded.docx · DAY 01 & PRACTICUM P01',
  subtitle: 'Built directly into the app — no ZIP import needed for updates or reviews. Includes 59 precision phoneme clips, 4-talker HVPT audio, and a 5-in-1 review suite.',
  blocks: [
    {
      id: 'd01-rule',
      type: 'rule_focus',
      sectionTag: 'PAPER RULE & CAUTION',
      title: 'Core Rule: Letter Names ≠ Phonemes',
      rule: 'Practice short a /æ/ and short i /ɪ/, plus consonants s /s/, t /t/, p /p/, n /n/, m /m/, d /d/. Blend each phoneme left to right instead of saying letter names.',
      cautions: [
        'Do not add an extra vowel /uh/ after /p/ or /t/.',
        'Keep final consonants clear and audible (sat, pin, dip).',
        'Saying "pee-eye-en" is naming letters, not blending /p/ + /ɪ/ + /n/.'
      ],
      contrastDemo: [
        { label: 'sat (/æ/)', speak: 'sat', note: 'short a /æ/', audioUrl: `${D01_AUDIO}/w-sat.mp3` },
        { label: 'sit (/ɪ/)', speak: 'sit', note: 'short i /ɪ/', audioUrl: `${D01_AUDIO}/w-sit.mp3` },
        { label: 'pan (/æ/)', speak: 'pan', note: 'short a /æ/', audioUrl: `${D01_AUDIO}/w-pan.mp3` },
        { label: 'pin (/ɪ/)', speak: 'pin', note: 'short i /ɪ/', audioUrl: `${D01_AUDIO}/w-pin.mp3` }
      ]
    },
    {
      id: 'd01-sounds',
      type: 'sound_board',
      sectionTag: 'SOUND BOARD · 8 TARGET SOUNDS',
      title: 'Tap-to-Hear Target Phonemes',
      instruction: 'Tap a tile to hear Kokoro IPA-exact pure phoneme + anchor words. Say only the pure consonant or short vowel sound aloud, then record yourself below.',
      recordPrompt: 'Read all 8 target phonemes and anchor words in order (keep short a /æ/ distinct from short i /ɪ/), then play back to check.',
      tiles: [
        { id: 's-a', grapheme: 'a', ipa: '/æ/', kind: 'vowel', anchor: 'sat · map · pan', speak: 'sat', audioUrl: `${D01_AUDIO}/s-a.mp3`, tip: 'Open jaw slightly, flat short a /æ/' },
        { id: 's-i', grapheme: 'i', ipa: '/ɪ/', kind: 'vowel', anchor: 'sit · pin · dip', speak: 'sit', audioUrl: `${D01_AUDIO}/s-i.mp3`, tip: 'Short relaxed i /ɪ/, not long /iː/' },
        { id: 's-s', grapheme: 's', ipa: '/s/', kind: 'consonant', anchor: 'sat · sad', speak: 'sat', audioUrl: `${D01_AUDIO}/s-s.mp3`, tip: 'Continuous voiceless hiss' },
        { id: 's-t', grapheme: 't', ipa: '/t/', kind: 'consonant', anchor: 'tip · tap · sat', speak: 'tip', audioUrl: `${D01_AUDIO}/s-t.mp3`, tip: 'Crisp release, no extra /uh/' },
        { id: 's-p', grapheme: 'p', ipa: '/p/', kind: 'consonant', anchor: 'pin · pat · map', speak: 'pin', audioUrl: `${D01_AUDIO}/s-p.mp3`, tip: 'Quick air puff, no extra /uh/' },
        { id: 's-n', grapheme: 'n', ipa: '/n/', kind: 'consonant', anchor: 'nap · nip · pin', speak: 'nap', audioUrl: `${D01_AUDIO}/s-n.mp3`, tip: 'Tongue tip behind upper teeth' },
        { id: 's-m', grapheme: 'm', ipa: '/m/', kind: 'consonant', anchor: 'map · mat', speak: 'map', audioUrl: `${D01_AUDIO}/s-m.mp3`, tip: 'Lips closed, hum through nose' },
        { id: 's-d', grapheme: 'd', ipa: '/d/', kind: 'consonant', anchor: 'dip · mad · sad', speak: 'dip', audioUrl: `${D01_AUDIO}/s-d.mp3`, tip: 'Clear voiced release at end' }
      ]
    },
    {
      id: 'd01-blend',
      type: 'blend_stepper',
      sectionTag: 'PAPER SEC B · SEGMENT & BLEND',
      title: 'Guided Blending & 12 Syllabus Words',
      instruction: 'Follow "touch → sound → blend" with your printed sheet. Tap Slow (0.75×) or Normal to verify, then record your blending.',
      recordPrompt: 'Record all 5 segmented-to-blended words (sound by sound, then blended) plus the 12 example words below so we can check final consonants and /æ/.',
      partAudioMap: {
        a: `${D01_AUDIO}/s-a.mp3`,
        i: `${D01_AUDIO}/s-i.mp3`,
        s: `${D01_AUDIO}/s-s.mp3`,
        t: `${D01_AUDIO}/s-t.mp3`,
        p: `${D01_AUDIO}/s-p.mp3`,
        n: `${D01_AUDIO}/s-n.mp3`,
        m: `${D01_AUDIO}/s-m.mp3`,
        d: `${D01_AUDIO}/s-d.mp3`
      },
      guided: [
        { id: 'b-sat', word: 'sat', parts: ['s', 'a', 't'], ipa: '/s/ + /æ/ + /t/', audioUrl: `${D01_AUDIO}/w-sat.mp3` },
        { id: 'b-pin', word: 'pin', parts: ['p', 'i', 'n'], ipa: '/p/ + /ɪ/ + /n/', audioUrl: `${D01_AUDIO}/w-pin.mp3` },
        { id: 'b-map', word: 'map', parts: ['m', 'a', 'p'], ipa: '/m/ + /æ/ + /p/', audioUrl: `${D01_AUDIO}/w-map.mp3` },
        { id: 'b-tin', word: 'tin', parts: ['t', 'i', 'n'], ipa: '/t/ + /ɪ/ + /n/', audioUrl: `${D01_AUDIO}/w-tin.mp3` },
        { id: 'b-nap', word: 'nap', parts: ['n', 'a', 'p'], ipa: '/n/ + /æ/ + /p/', audioUrl: `${D01_AUDIO}/w-nap.mp3` }
      ],
      wordList: ['sat', 'sit', 'pin', 'tip', 'tap', 'nap', 'map', 'mat', 'mad', 'sad', 'dip', 'tin'],
      wordAudioMap: {
        sat: `${D01_AUDIO}/w-sat.mp3`,
        sit: `${D01_AUDIO}/w-sit.mp3`,
        pin: `${D01_AUDIO}/w-pin.mp3`,
        tip: `${D01_AUDIO}/w-tip.mp3`,
        tap: `${D01_AUDIO}/w-tap.mp3`,
        nap: `${D01_AUDIO}/w-nap.mp3`,
        map: `${D01_AUDIO}/w-map.mp3`,
        mat: `${D01_AUDIO}/w-mat.mp3`,
        mad: `${D01_AUDIO}/w-mad.mp3`,
        sad: `${D01_AUDIO}/w-sad.mp3`,
        dip: `${D01_AUDIO}/w-dip.mp3`,
        tin: `${D01_AUDIO}/w-tin.mp3`
      }
    },
    {
      id: 'd01-unseen',
      type: 'unseen_decoder',
      sectionTag: 'PAPER SEC C · UNSEEN TRANSFER (10 ITEMS)',
      title: 'Pseudoword Decoding Check',
      instruction: 'Read each pseudoword on paper FIRST without guessing a real-word meaning. Then tap Listen (IPA-exact /æ/ & /ɪ/) to check and record your 10-item read-through below.',
      recordPrompt: 'Read all 10 pseudowords in order from tas* to tis*, watching that short a /æ/ (tas*, das*, dat*) does not drift toward /ɑː/.',
      items: [
        { id: 'u-01', text: 'tas*', pattern: 'CVC (short a)', ipa: '/t/ /æ/ /s/', speak: 'tass', audioUrl: `${D01_AUDIO}/u-01.mp3` },
        { id: 'u-02', text: 'pam*', pattern: 'CVC (short a)', ipa: '/p/ /æ/ /m/', speak: 'pam', audioUrl: `${D01_AUDIO}/u-02.mp3` },
        { id: 'u-03', text: 'nat*', pattern: 'CVC (short a)', ipa: '/n/ /æ/ /t/', speak: 'nat', audioUrl: `${D01_AUDIO}/u-03.mp3` },
        { id: 'u-04', text: 'mip*', pattern: 'CVC (short i)', ipa: '/m/ /ɪ/ /p/', speak: 'mip', audioUrl: `${D01_AUDIO}/u-04.mp3` },
        { id: 'u-05', text: 'pis*', pattern: 'CVC (short i)', ipa: '/p/ /ɪ/ /s/', speak: 'piss', audioUrl: `${D01_AUDIO}/u-05.mp3` },
        { id: 'u-06', text: 'tam*', pattern: 'CVC (short a)', ipa: '/t/ /æ/ /m/', speak: 'tam', audioUrl: `${D01_AUDIO}/u-06.mp3` },
        { id: 'u-07', text: 'nim*', pattern: 'CVC (short i)', ipa: '/n/ /ɪ/ /m/', speak: 'nim', audioUrl: `${D01_AUDIO}/u-07.mp3` },
        { id: 'u-08', text: 'das*', pattern: 'CVC (short a)', ipa: '/d/ /æ/ /s/', speak: 'dass', audioUrl: `${D01_AUDIO}/u-08.mp3` },
        { id: 'u-09', text: 'dat*', pattern: 'CVC (short a)', ipa: '/d/ /æ/ /t/', speak: 'dat', audioUrl: `${D01_AUDIO}/u-09.mp3` },
        { id: 'u-10', text: 'tis*', pattern: 'CVC (short i)', ipa: '/t/ /ɪ/ /s/', speak: 'tiss', audioUrl: `${D01_AUDIO}/u-10.mp3` }
      ]
    },
    {
      id: 'd01-dictation',
      type: 'blind_dictation',
      sectionTag: 'PAPER SEC F · BLIND AUDIO DICTATION (5 WORDS)',
      title: 'Blind Listening & Spelling Test',
      instruction: 'Words stay hidden until you reveal them. Tap Play, write your answer on Paper Section F (or type below), then reveal to check.',
      words: [
        { id: 'dict-1', word: 'sat', hint: 'CVC · short a /æ/', audioUrl: `${D01_AUDIO}/w-sat.mp3` },
        { id: 'dict-2', word: 'pin', hint: 'CVC · short i /ɪ/', audioUrl: `${D01_AUDIO}/w-pin.mp3` },
        { id: 'dict-3', word: 'mat', hint: 'CVC · short a /æ/', audioUrl: `${D01_AUDIO}/w-mat.mp3` },
        { id: 'dict-4', word: 'dip', hint: 'CVC · short i /ɪ/', audioUrl: `${D01_AUDIO}/w-dip.mp3` },
        { id: 'dict-5', word: 'nap', hint: 'CVC · short a /æ/', audioUrl: `${D01_AUDIO}/w-nap.mp3` }
      ]
    },
    {
      id: 'd01-reading',
      type: 'reading_companion',
      sectionTag: 'PAPER SEC E · CONTROLLED READING',
      title: 'Sam and the Map',
      instruction: 'Tap any sentence to hear clean Kokoro pronunciation. Record your full passage read-aloud below for feedback.',
      recordPrompt: 'Read "Sam and the Map" straight through, keeping short a /æ/ crisp in Sam, Pam, map, mat, and sat with clean final consonants.',
      fullAudioUrl: `${D01_AUDIO}/r-full.mp3`,
      sentenceAudioUrls: [
        `${D01_AUDIO}/r-01.mp3`,
        `${D01_AUDIO}/r-02.mp3`,
        `${D01_AUDIO}/r-03.mp3`,
        `${D01_AUDIO}/r-04.mp3`,
        `${D01_AUDIO}/r-05.mp3`,
        `${D01_AUDIO}/r-06.mp3`,
        `${D01_AUDIO}/r-07.mp3`,
        `${D01_AUDIO}/r-08.mp3`,
        `${D01_AUDIO}/r-09.mp3`
      ],
      sentences: [
        'Sam has a map.',
        'Pam sat on a mat.',
        'Tim has a pin.',
        'Sam taps the map and points to a spot.',
        'Pam can see the mark.',
        'Tim sits and pats the mat.',
        '"Can we go?" asks Pam.',
        'They take the map and set off.',
        'The little trip gives them a reason to say each sound clearly.'
      ],
      tasks: [
        'Write or say a one-sentence summary without looking back.',
        'Underline three words on paper with today’s CVC pattern.',
        'Find one sentence showing a sequence of actions.',
        'Change one detail and retell the scene in two complete English sentences.'
      ]
    },
    {
      id: 'd01-tpr',
      type: 'tpr_timer',
      sectionTag: 'PAPER SEC G & PRACTICUM P01 · MOCK TEACHING',
      title: '1-Min TPR & 6:30 Practicum Timer',
      instruction: 'Rehearse with <=3 short English instructions. Record your 1-min micro-demo or P01 practicum below so I can critique pacing, clarity, and correction phrases.',
      recordPrompt: 'Record a 1-minute TPR micro-demo or the full 6:30 P01 practicum, then export the Battle Report ZIP for line-by-line teaching and pronunciation feedback.',
      teacherVoice: 'Point to M. Say /m/. Blend /m/ + /a/ + /p/. Now try a different target without my model.',
      teacherVoiceAudioUrl: `${D01_AUDIO}/tpr-voice.mp3`,
      presets: [
        { id: 't-60', label: '1-Min Micro-Demo (60s)', seconds: 60 },
        { id: 't-390', label: 'Full P01 Practicum (6:30)', seconds: 390 }
      ],
      phases: [
        '0:00–0:45 · Greeting + one clear observable objective',
        '0:45–2:00 · Accurate demo: sound + gesture + print together',
        '2:00–4:00 · Two scaffolded attempts with a varied target',
        '4:00–5:30 · One independent unseen item (note if hints needed)',
        '5:30–6:30 · Non-shaming correction + one new exit check'
      ],
      checklist: [
        'Used <=3 short English classroom instructions',
        'Contrasted letter name vs. pure phoneme sound',
        'Included one non-shaming correction phrase',
        'Ended with one unseen transfer exit check'
      ]
    }
  ],
  reviewSuite: {
    gpcFlash: {
      title: 'Visual + Auditory Flash Drill',
      tip: 'UFLI daily warm-up: see the grapheme and fire the pure phoneme (zero trailing /uh/), then spell blind from audio and verify.',
      visualCards: [
        { id: 'vf-a', grapheme: 'a', ipa: '/æ/', anchor: 'sat · map', audioUrl: `${D01_AUDIO}/s-a.mp3`, caution: 'Spread lips wide for crisp /æ/ — do not drift to /ɑː/' },
        { id: 'vf-i', grapheme: 'i', ipa: '/ɪ/', anchor: 'sit · pin', audioUrl: `${D01_AUDIO}/s-i.mp3`, caution: 'Keep /ɪ/ short and relaxed — do not stretch to /iː/' },
        { id: 'vf-s', grapheme: 's', ipa: '/s/', anchor: 'sat · sad', audioUrl: `${D01_AUDIO}/s-s.mp3`, caution: 'Voiceless hiss — keep vocal cords still' },
        { id: 'vf-t', grapheme: 't', ipa: '/t/', anchor: 'tip · tap', audioUrl: `${D01_AUDIO}/s-t.mp3`, caution: 'Crisp unvoiced burst — never add trailing /tuh/' },
        { id: 'vf-p', grapheme: 'p', ipa: '/p/', anchor: 'pin · pat', audioUrl: `${D01_AUDIO}/s-p.mp3`, caution: 'Light puff of air — never add trailing /puh/' },
        { id: 'vf-n', grapheme: 'n', ipa: '/n/', anchor: 'nap · nip', audioUrl: `${D01_AUDIO}/s-n.mp3`, caution: 'Tongue tip on alveolar ridge, voiced through the nose' },
        { id: 'vf-m', grapheme: 'm', ipa: '/m/', anchor: 'map · mat', audioUrl: `${D01_AUDIO}/s-m.mp3`, caution: 'Lips sealed for a gentle hum — keep mouth closed' },
        { id: 'vf-d', grapheme: 'd', ipa: '/d/', anchor: 'dip · mad', audioUrl: `${D01_AUDIO}/s-d.mp3`, caution: 'Clean voiced tap — never add trailing /duh/' }
      ],
      auditoryCards: [
        { id: 'af-1', answer: 'sat', ipa: '/sæt/', audioUrl: `${D01_AUDIO}/w-sat.mp3` },
        { id: 'af-2', answer: 'sit', ipa: '/sɪt/', audioUrl: `${D01_AUDIO}/w-sit.mp3` },
        { id: 'af-3', answer: 'pin', ipa: '/pɪn/', audioUrl: `${D01_AUDIO}/w-pin.mp3` },
        { id: 'af-4', answer: 'pan', ipa: '/pæn/', audioUrl: `${D01_AUDIO}/w-pan.mp3` },
        { id: 'af-5', answer: 'dip', ipa: '/dɪp/', audioUrl: `${D01_AUDIO}/w-dip.mp3` },
        { id: 'af-6', answer: 'mat', ipa: '/mæt/', audioUrl: `${D01_AUDIO}/w-mat.mp3` }
      ]
    },
    wordChains: {
      title: 'Single-Sound Word Chains',
      tip: 'Swap just 1 letter/phoneme per step — spot the changed position first, then blend aloud for automaticity.',
      chains: [
        {
          id: 'chain-1',
          name: 'Chain A · Short a /æ/ vs. Short i /ɪ/',
          steps: [
            { id: 'wc-1', word: 'sat', changedIdx: -1, note: 'Start CVC (/æ/)', audioUrl: `${D01_AUDIO}/w-sat.mp3` },
            { id: 'wc-2', word: 'sit', changedIdx: 1, note: 'a → i (/æ/ → /ɪ/)', audioUrl: `${D01_AUDIO}/w-sit.mp3` },
            { id: 'wc-3', word: 'sip', changedIdx: 2, note: 't → p (final sound)', audioUrl: `${D01_AUDIO}/w-sip.mp3` },
            { id: 'wc-4', word: 'tip', changedIdx: 0, note: 's → t (initial sound)', audioUrl: `${D01_AUDIO}/w-tip.mp3` },
            { id: 'wc-5', word: 'tap', changedIdx: 1, note: 'i → a (/ɪ/ → /æ/)', audioUrl: `${D01_AUDIO}/w-tap.mp3` },
            { id: 'wc-6', word: 'tan', changedIdx: 2, note: 'p → n (final sound)', audioUrl: `${D01_AUDIO}/w-tan.mp3` }
          ]
        },
        {
          id: 'chain-2',
          name: 'Chain B · Nasals & Stops Rapid Switch',
          steps: [
            { id: 'wc-7', word: 'tin', changedIdx: -1, note: 'Start CVC (/ɪ/)', audioUrl: `${D01_AUDIO}/w-tin.mp3` },
            { id: 'wc-8', word: 'pin', changedIdx: 0, note: 't → p', audioUrl: `${D01_AUDIO}/w-pin.mp3` },
            { id: 'wc-9', word: 'pit', changedIdx: 2, note: 'n → t', audioUrl: `${D01_AUDIO}/w-pit.mp3` },
            { id: 'wc-10', word: 'pat', changedIdx: 1, note: 'i → a (/ɪ/ → /æ/)', audioUrl: `${D01_AUDIO}/w-pat.mp3` },
            { id: 'wc-11', word: 'mat', changedIdx: 0, note: 'p → m', audioUrl: `${D01_AUDIO}/w-mat.mp3` },
            { id: 'wc-12', word: 'map', changedIdx: 2, note: 't → p', audioUrl: `${D01_AUDIO}/w-map.mp3` }
          ]
        }
      ]
    },
    hvptTrials: {
      title: '4-Talker HVPT Discrimination',
      articulatoryCue: 'Articulatory anchors: /æ/ wide spread lips (sat/pan/tap/map); /ɪ/ short relaxed (sit/pin/tip); /ɑː/ tall open jaw (sot/top/mop/pot).',
      trials: [
        { id: 'hv-01', talker: 'Voice A · Female (Heart)', target: 'sat', targetIpa: '/sæt/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-01.mp3`, options: [{ word: 'sat', ipa: '/æ/' }, { word: 'sit', ipa: '/ɪ/' }, { word: 'sot', ipa: '/ɑː/' }] },
        { id: 'hv-02', talker: 'Voice B · Male (Puck)', target: 'sot', targetIpa: '/sɑt/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-02.mp3`, options: [{ word: 'sat', ipa: '/æ/' }, { word: 'sit', ipa: '/ɪ/' }, { word: 'sot', ipa: '/ɑː/' }] },
        { id: 'hv-03', talker: 'Voice C · Female (Nova)', target: 'sit', targetIpa: '/sɪt/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-03.mp3`, options: [{ word: 'sat', ipa: '/æ/' }, { word: 'sit', ipa: '/ɪ/' }, { word: 'sot', ipa: '/ɑː/' }] },
        { id: 'hv-04', talker: 'Voice D · Female (Jessica)', target: 'pan', targetIpa: '/pæn/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-04.mp3`, options: [{ word: 'pan', ipa: '/æ/' }, { word: 'pin', ipa: '/ɪ/' }] },
        { id: 'hv-05', talker: 'Voice B · Male (Puck)', target: 'pin', targetIpa: '/pɪn/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-05.mp3`, options: [{ word: 'pan', ipa: '/æ/' }, { word: 'pin', ipa: '/ɪ/' }] },
        { id: 'hv-06', talker: 'Voice A · Female (Heart)', target: 'tap', targetIpa: '/tæp/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-06.mp3`, options: [{ word: 'tap', ipa: '/æ/' }, { word: 'tip', ipa: '/ɪ/' }, { word: 'top', ipa: '/ɑː/' }] },
        { id: 'hv-07', talker: 'Voice C · Female (Nova)', target: 'top', targetIpa: '/tɑp/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-07.mp3`, options: [{ word: 'tap', ipa: '/æ/' }, { word: 'tip', ipa: '/ɪ/' }, { word: 'top', ipa: '/ɑː/' }] },
        { id: 'hv-08', talker: 'Voice B · Male (Puck)', target: 'tip', targetIpa: '/tɪp/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-08.mp3`, options: [{ word: 'tap', ipa: '/æ/' }, { word: 'tip', ipa: '/ɪ/' }, { word: 'top', ipa: '/ɑː/' }] },
        { id: 'hv-09', talker: 'Voice D · Female (Jessica)', target: 'map', targetIpa: '/mæp/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-09.mp3`, options: [{ word: 'map', ipa: '/æ/' }, { word: 'mop', ipa: '/ɑː/' }] },
        { id: 'hv-10', talker: 'Voice A · Female (Heart)', target: 'mop', targetIpa: '/mɑp/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-10.mp3`, options: [{ word: 'map', ipa: '/æ/' }, { word: 'mop', ipa: '/ɑː/' }] },
        { id: 'hv-11', talker: 'Voice B · Male (Puck)', target: 'pat', targetIpa: '/pæt/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-11.mp3`, options: [{ word: 'pat', ipa: '/æ/' }, { word: 'pit', ipa: '/ɪ/' }, { word: 'pot', ipa: '/ɑː/' }] },
        { id: 'hv-12', talker: 'Voice C · Female (Nova)', target: 'pot', targetIpa: '/pɑt/', audioUrl: `${D01_AUDIO}/hvpt/hvpt-12.mp3`, options: [{ word: 'pat', ipa: '/æ/' }, { word: 'pit', ipa: '/ɪ/' }, { word: 'pot', ipa: '/ɑː/' }] }
      ]
    },
    connectedCheck: {
      title: 'Error Bank Clear + Controlled Sentences',
      tip: 'Missed or shaky items enter the error bank automatically and clear after 2 consecutive wins; 3 controlled sentences below test sentence-level transfer.',
      sentences: [
        { text: 'Sam has a map.', audioUrl: `${D01_AUDIO}/r-01.mp3` },
        { text: 'Pam sat on a mat.', audioUrl: `${D01_AUDIO}/r-02.mp3` },
        { text: 'Tim sits and pats the mat.', audioUrl: `${D01_AUDIO}/r-06.mp3` }
      ]
    },
    microDemos: {
      title: 'Off-Script 60s Micro-Demo + A/B Playback',
      tip: 'Draw 1 random teaching point off-script for 60 seconds, catch 1 fix on playback, re-record, then use Play A/B to compare.',
      correctionProtocol: 'Shame-free correction reflex: pause & prompt self-repair ("Listen to the middle sound, try again.") → if needed, model quietly → have the student repeat the full word/sentence.',
      prompts: [
        { id: 'md-1', title: 'Letter Name A vs. Short Vowel /æ/', goal: 'Model in <=3 short cues: say /æ/ directly (not letter name "ey") with a hand gesture, then verify on 1 fresh word (e.g., nap).' },
        { id: 'md-2', title: 'Eliminate Schwa Tail on Stops (/puh/ → /p/)', goal: 'Show beginners how to release crisp /p/ and /t/ when blending pin / tip with zero extra vowel, plus 1 shame-free correction.' },
        { id: 'md-3', title: 'Short a /æ/ vs. Short i /ɪ/ Minimal Pairs', goal: 'Run listen → repeat → gesture-switch with sat/sit or pan/pin, completing model + 1 independent transfer check within 60s.' },
        { id: 'md-4', title: 'Pseudoword Transfer Check (tas* / mip*)', goal: 'Explain why pseudowords prevent rote memorization, blend 1 pseudoword together, and rehearse prompt-first, model-second correction.' }
      ]
    }
  }
};

export const BUILTIN_COMPANION_MODULES = [PHONICS_DAY_01_MODULE];
/**
 * Personal Fossilized Pronunciation Rescue Cards (14 words captured from Caleb's real voice recordings).
 * Combines US IPA, familiar rhyme contrast anchor, and a 6-8 word daily micro-sentence for 1-3 day spaced oral retrieval.
 */
export const PERSONAL_PRONUNCIATION_RESCUE_CARDS = [
  { id: 'pron-gauge', word: 'gauge', ipa: '/ɡeɪdʒ/', rhymeAnchor: 'page / cage (GAYJ, not goog)', microSentence: 'Check the pressure gauge on the page.' },
  { id: 'pron-scarce', word: 'scarce', ipa: '/skers/', rhymeAnchor: 'stairs / cares (keep /k/, not seers)', microSentence: 'Clean water is scarce near the stairs.' },
  { id: 'pron-pivotal', word: 'pivotal', ipa: '/ˈpɪv.ə.təl/', rhymeAnchor: 'PIV-uh-tul (no extra "r")', microSentence: 'This is a pivotal moment for the team.' },
  { id: 'pron-oasis', word: 'oasis', ipa: '/oʊˈeɪ.sɪs/', rhymeAnchor: 'oh-AY-sis (stress 2nd syllable)', microSentence: 'We found a quiet oasis in the desert.' },
  { id: 'pron-repatriate', word: 'repatriate', ipa: '/ˌriːˈpeɪ.tri.eɪt/', rhymeAnchor: 'ree-PAY-tree-ate (/eɪ/, not /iː/)', microSentence: 'They helped repatriate stranded travelers.' },
  { id: 'pron-beacon', word: 'beacon', ipa: '/ˈbiː.kən/', rhymeAnchor: 'BEE-kun (long /iː/, not bison)', microSentence: 'The bright beacon guided the boats home.' },
  { id: 'pron-world', word: 'world', ipa: '/wɜːrld/', rhymeAnchor: 'curl /r/ + dark /l/ (world ≠ word)', microSentence: 'One kind word can change the whole world.' },
  { id: 'pron-ruins', word: 'ruins', ipa: '/ˈruː.ɪnz/', rhymeAnchor: 'ROO-inz (2 syllables, not rins)', microSentence: 'Tourists walked through the ancient stone ruins.' },
  { id: 'pron-river', word: 'river', ipa: '/ˈrɪv.ər/', rhymeAnchor: 'RIV-er (short /ɪ/, not raver)', microSentence: 'Smooth pebbles lined the shallow river.' },
  { id: 'pron-strolled', word: 'strolled', ipa: '/stroʊld/', rhymeAnchor: 'STROHLD (keep /tr/, not scored)', microSentence: 'Families strolled along the wooden pier.' },
  { id: 'pron-embarrassed', word: 'embarrassed', ipa: '/ɪmˈbær.əst/', rhymeAnchor: 'im-BAIR-ust (stress 2nd syllable, crisp -st)', microSentence: 'He felt embarrassed about the tiny mistake.' },
  { id: 'pron-beside', word: 'beside', ipa: '/bɪˈsaɪd/', rhymeAnchor: 'bi-SIDE (long /aɪ/ like side, not besad)', microSentence: 'She sat beside the quiet river bank.' },
  { id: 'pron-enormous', word: 'enormous', ipa: '/ɪˈnɔːr.məs/', rhymeAnchor: 'ih-NOR-mus (stress on NOR, not E-normous)', microSentence: 'The ancient tower cast an enormous shadow.' },
  { id: 'pron-vowel', word: 'vowel', ipa: '/ˈvaʊ.əl/', rhymeAnchor: 'VOW-ul (rhymes with towel, not vohl)', microSentence: 'Keep every short vowel crisp and clear.' }
];

export function listPronunciationRescueCards(data = {}) {
  const custom = Array.isArray(data?.dailyPack?.pronunciation_fsrs_drills)
    ? data.dailyPack.pronunciation_fsrs_drills
    : [];
  const byWord = new Map();
  for (const c of PERSONAL_PRONUNCIATION_RESCUE_CARDS) {
    byWord.set(c.word.toLowerCase(), { ...c });
  }
  for (const item of custom) {
    const w = String(item?.word || '').trim().toLowerCase();
    if (!w) continue;
    const prev = byWord.get(w) || { id: `pron-${w}`, word: w };
    byWord.set(w, {
      id: prev.id || `pron-${w}`,
      word: w,
      ipa: String(item?.ipa || prev.ipa || ''),
      rhymeAnchor: String(item?.rhyme_anchor || item?.rhymeAnchor || prev.rhymeAnchor || ''),
      microSentence: String(item?.micro_sentence || item?.microSentence || prev.microSentence || '')
    });
  }
  return [...byWord.values()];
}

/**
 * Normalize any user/pack-provided companion module JSON into a safe structure.
 */
export function normalizeCompanionModule(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const id = String(raw.id || '').trim() || `custom-${Date.now()}`;
  const title = String(raw.title || raw.name || 'Adaptive Companion').trim();
  const shortTitle = String(raw.shortTitle || raw.short_title || title).trim().slice(0, 18);
  const homeLabel = String(raw.homeLabel || raw.home_label || `📄 Companion · ${shortTitle}`).trim();
  const blocks = Array.isArray(raw.blocks)
    ? raw.blocks.filter(b => b && typeof b === 'object' && typeof b.type === 'string')
    : [];
  if (!blocks.length) return null;
  return {
    id,
    homeLabel,
    shortTitle,
    badge: String(raw.badge || 'ADAPTIVE PAPER COMPANION').trim(),
    title,
    paperRef: String(raw.paperRef || raw.paper_ref || '').trim(),
    subtitle: String(raw.subtitle || '').trim(),
    blocks,
    reviewSuite: raw.reviewSuite && typeof raw.reviewSuite === 'object' ? raw.reviewSuite : null
  };
}

/**
 * Collect all available companion modules:
 * 1) Built-in modules (website-native, zero-ZIP updates)
 * 2) Daily pack embedded companion_lab / adaptive_companion (if present)
 * 3) User-imported custom modules in data.companionState.customModules
 */
export function listCompanionModules(data = {}) {
  const byId = new Map();
  const packComp = data?.dailyPack?.companion_lab || data?.dailyPack?.adaptive_companion || data?.dailyPack?.companionLab || null;
  if (packComp) {
    const arr = Array.isArray(packComp) ? packComp : [packComp];
    for (const item of arr) {
      const norm = normalizeCompanionModule(item);
      if (norm) byId.set(norm.id, { ...norm, source: 'daily_pack' });
    }
  }
  const custom = Array.isArray(data?.companionState?.customModules) ? data.companionState.customModules : [];
  for (const item of custom) {
    const norm = normalizeCompanionModule(item);
    if (norm && !byId.has(norm.id)) byId.set(norm.id, { ...norm, source: 'custom' });
  }
  for (const item of BUILTIN_COMPANION_MODULES) {
    if (!byId.has(item.id)) byId.set(item.id, { ...item, source: 'builtin' });
  }
  return [...byId.values()];
}

/**
 * Resolve the currently active companion module for Home button & Companion page.
 */
export function resolveActiveCompanionModule(data = {}) {
  const list = listCompanionModules(data);
  const preferredId = String(data?.companionState?.activeModuleId || '').trim();
  if (preferredId) {
    const hit = list.find(m => m.id === preferredId);
    if (hit) return hit;
  }
  return list[0] || PHONICS_DAY_01_MODULE;
}

/**
 * Upsert a missed item into a module's cross-day Error Bank (resets consecutive pass streak to 0).
 */
export function upsertCompanionErrorBank(prog, item) {
  if (!prog || typeof prog !== 'object' || !item?.id) return null;
  if (!prog.errorBank || typeof prog.errorBank !== 'object') prog.errorBank = {};
  const key = String(item.id);
  const prev = prog.errorBank[key] || { id: key, misses: 0, streak: 0, cleared: false };
  prog.errorBank[key] = {
    id: key,
    label: String(item.label || prev.label || key),
    ipa: String(item.ipa || prev.ipa || ''),
    audioUrl: String(item.audioUrl || prev.audioUrl || ''),
    source: String(item.source || prev.source || 'review'),
    misses: Number(prev.misses || 0) + 1,
    streak: 0,
    cleared: false,
    updatedAt: new Date().toISOString()
  };
  return prog.errorBank[key];
}

/**
 * Record a clean pass on an Error Bank item (clears once streak >= 2, following Star Words rule).
 */
export function recordCompanionErrorPass(prog, key, requiredStreak = 2) {
  if (!prog?.errorBank?.[key]) return null;
  const entry = prog.errorBank[key];
  entry.streak = Number(entry.streak || 0) + 1;
  entry.cleared = entry.streak >= requiredStreak;
  entry.updatedAt = new Date().toISOString();
  return entry;
}

/**
 * List active (uncleared) and cleared Error Bank items for a module progress object.
 */
export function collectCompanionErrorBank(prog) {
  const bank = prog?.errorBank && typeof prog.errorBank === 'object' ? Object.values(prog.errorBank) : [];
  return {
    open: bank.filter(x => x && !x.cleared),
    cleared: bank.filter(x => x && x.cleared)
  };
}

/**
 * Summarize companion progress (Study + all 5 Review Modes) for UI badge & unified Battle Report export.
 */
export function summarizeCompanionEvidence(data = {}) {
  const st = data?.companionState && typeof data.companionState === 'object' ? data.companionState : {};
  const active = resolveActiveCompanionModule(data);
  const progressMap = st.progress && typeof st.progress === 'object' ? st.progress : {};
  const modulesSummary = Object.entries(progressMap).map(([modId, p]) => {
    const doneIds = Array.isArray(p?.doneIds) ? [...new Set(p.doneIds)] : [];
    const unseen = p?.unseenMarks && typeof p.unseenMarks === 'object' ? p.unseenMarks : {};
    const dict = p?.dictationResults && typeof p.dictationResults === 'object' ? p.dictationResults : {};
    const recMap = p?.recordingIds && typeof p.recordingIds === 'object' ? p.recordingIds : {};
    const recCount = Object.values(recMap).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
    const hvpt = p?.hvptResults && typeof p.hvptResults === 'object' ? Object.values(p.hvptResults) : [];
    const flashDone = Array.isArray(p?.flashDoneIds) ? [...new Set(p.flashDoneIds)].length : 0;
    const chainDone = Array.isArray(p?.chainDoneIds) ? [...new Set(p.chainDoneIds)].length : 0;
    const microDemoDone = Array.isArray(p?.microDemoDoneIds) ? [...new Set(p.microDemoDoneIds)].length : 0;
    const pronRescueDone = Array.isArray(p?.pronRescueDoneIds) ? [...new Set(p.pronRescueDoneIds)].length : 0;
    const bank = collectCompanionErrorBank(p);
    return {
      module_id: modId,
      done_items: doneIds.length,
      unseen_clean: Object.values(unseen).filter(v => v === 'clean').length,
      unseen_review: Object.values(unseen).filter(v => v === 'review').length,
      dictation_checked: Object.values(dict).filter(v => v && v.revealed).length,
      dictation_correct: Object.values(dict).filter(v => v && v.correct === true).length,
      hvpt_total: hvpt.length,
      hvpt_correct: hvpt.filter(x => x && x.correct === true).length,
      flash_done: flashDone,
      chain_done: chainDone,
      micro_demo_done: microDemoDone,
      pron_rescue_done: pronRescueDone,
      error_bank_open: bank.open.length,
      error_bank_cleared: bank.cleared.length,
      recording_count: recCount,
      last_studied_at: String(p?.lastStudiedAt || '')
    };
  });
  return {
    active_module_id: active?.id || '',
    active_module_title: active?.title || '',
    modules: modulesSummary,
    counts_as_mastery_k: false
  };
}

/**
 * Determine safe file extension from recording MIME type.
 */
export function companionRecordingExt(mimeType = '') {
  const m = String(mimeType || '').toLowerCase();
  if (m.includes('mp4') || m.includes('m4a') || m.includes('aac')) return 'm4a';
  if (m.includes('webm')) return 'webm';
  if (m.includes('ogg')) return 'ogg';
  if (m.includes('wav')) return 'wav';
  if (m.includes('mpeg') || m.includes('mp3')) return 'mp3';
  return 'bin';
}

/**
 * Build structured Companion Battle Report payload for ZIP export (with audio recordings & all 5 review modes).
 */
export function buildCompanionBattleReport({
  module = PHONICS_DAY_01_MODULE,
  progress = {},
  recordings = [],
  appVersion = '20.6.1',
  exportedAt = new Date().toISOString()
} = {}) {
  const doneIds = Array.isArray(progress?.doneIds) ? [...new Set(progress.doneIds)] : [];
  const unseenMarks = progress?.unseenMarks && typeof progress.unseenMarks === 'object' ? { ...progress.unseenMarks } : {};
  const dictationResults = progress?.dictationResults && typeof progress.dictationResults === 'object' ? { ...progress.dictationResults } : {};
  const checklistIds = Array.isArray(progress?.checklistIds) ? [...new Set(progress.checklistIds)] : [];
  const hvptResults = progress?.hvptResults && typeof progress.hvptResults === 'object' ? { ...progress.hvptResults } : {};
  const flashDoneIds = Array.isArray(progress?.flashDoneIds) ? [...new Set(progress.flashDoneIds)] : [];
  const chainDoneIds = Array.isArray(progress?.chainDoneIds) ? [...new Set(progress.chainDoneIds)] : [];
  const microDemoDoneIds = Array.isArray(progress?.microDemoDoneIds) ? [...new Set(progress.microDemoDoneIds)] : [];
  const pronRescueDoneIds = Array.isArray(progress?.pronRescueDoneIds) ? [...new Set(progress.pronRescueDoneIds)] : [];
  const bank = collectCompanionErrorBank(progress);

  const unseenClean = Object.values(unseenMarks).filter(v => v === 'clean').length;
  const unseenReview = Object.values(unseenMarks).filter(v => v === 'review').length;
  const dictChecked = Object.values(dictationResults).filter(v => v && v.revealed).length;
  const dictCorrect = Object.values(dictationResults).filter(v => v && v.correct === true).length;
  const hvptArr = Object.values(hvptResults);

  const blockTitleById = new Map((module?.blocks || []).map(b => [b.id, b.title || b.id]));
  blockTitleById.set('review-connected', 'Review · Controlled Sentences');
  blockTitleById.set('review-micro-demo', 'Review · 60s Off-Script Micro-Demo');

  const recList = (Array.isArray(recordings) ? recordings : []).map(r => {
    const ext = companionRecordingExt(r.mimeType || r.mime_type || '');
    const safeBlock = String(r.taskId || r.block_id || 'block').replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeId = String(r.id || Date.now()).replace(/[^a-zA-Z0-9_-]/g, '_');
    const file = r.file || `recordings/${safeBlock}_${safeId}.${ext}`;
    return {
      id: String(r.id || ''),
      block_id: String(r.taskId || r.block_id || ''),
      block_title: blockTitleById.get(r.taskId || r.block_id) || String(r.taskId || r.block_id || ''),
      role: String(r.role || 'original'),
      file,
      mime_type: String(r.mimeType || r.mime_type || 'application/octet-stream'),
      duration_ms: Number(r.durationMs ?? r.duration_ms ?? 0),
      bytes: Number(r.bytes?.length ?? r.byteLength ?? r.size ?? 0),
      sha256: String(r.sha256 || ''),
      created_at: String(r.createdAt || r.created_at || '')
    };
  });

  return {
    schema: 'yandao-companion-battle-report-v1',
    app_version: String(appVersion || '20.6.1'),
    exported_at: String(exportedAt),
    module_id: String(module?.id || ''),
    module_title: String(module?.title || ''),
    paper_ref: String(module?.paperRef || ''),
    last_studied_at: String(progress?.lastStudiedAt || ''),
    summary: {
      done_items: doneIds.length,
      unseen_clean: unseenClean,
      unseen_review: unseenReview,
      dictation_checked: dictChecked,
      dictation_correct: dictCorrect,
      checklist_done: checklistIds.length,
      hvpt_total: hvptArr.length,
      hvpt_correct: hvptArr.filter(x => x && x.correct === true).length,
      flash_done: flashDoneIds.length,
      chain_done: chainDoneIds.length,
      micro_demo_done: microDemoDoneIds.length,
      pron_rescue_done: pronRescueDoneIds.length,
      error_bank_open: bank.open.length,
      error_bank_cleared: bank.cleared.length,
      recording_count: recList.length
    },
    done_ids: doneIds,
    unseen_marks: unseenMarks,
    dictation_results: dictationResults,
    checklist_ids: checklistIds,
    pron_rescue_done_ids: pronRescueDoneIds,
    hvpt_results: hvptResults,
    error_bank_open: bank.open,
    error_bank_cleared: bank.cleared,
    recordings: recList
  };
}

/**
 * Render human-readable Markdown battle report for Caleb & Gemini review.
 */
export function companionBattleReportMarkdown(report) {
  const s = report?.summary || {};
  const lines = [
    `# Paper Companion & Review Battle Report · ${report?.module_title || report?.module_id || 'Companion'}`, 
    '',
    `- Exported at: ${report?.exported_at || ''}`, 
    `- App version: v${report?.app_version || ''}`, 
    report?.paper_ref ? `- Print sheet: ${report.paper_ref}` : null,
    `- New items practiced / marked steady: ${s.done_items ?? 0}`, 
    `- Pseudoword decoding: ${s.unseen_clean ?? 0} clean · ${s.unseen_review ?? 0} needs review`, 
    `- Blind dictation: ${s.dictation_checked ?? 0} checked · ${s.dictation_correct ?? 0} correct`, 
    `- 4-Talker HVPT accuracy: ${s.hvpt_correct ?? 0} / ${s.hvpt_total ?? 0}`, 
    `- Flash drills: ${s.flash_done ?? 0} · Word chains: ${s.chain_done ?? 0} · 60s demos: ${s.micro_demo_done ?? 0} · Pronunciation rescue: ${s.pron_rescue_done ?? 0}`, 
    `- Error bank: ${s.error_bank_open ?? 0} open · ${s.error_bank_cleared ?? 0} cleared`, 
    `- Packaged recordings: ${s.recording_count ?? 0}`, 
    '',
    '## Recording Manifest (for Pronunciation & Teaching Feedback)'
  ].filter(Boolean);

  if (Array.isArray(report?.recordings) && report.recordings.length) {
    for (const r of report.recordings) {
      const sec = ((Number(r.duration_ms) || 0) / 1000).toFixed(1);
      lines.push(`- \`${r.file}\` · ${r.block_title} (${r.role === 'retry' ? 'Retry' : 'First'}, ${sec}s, ${r.mime_type})`);
    }
  } else {
    lines.push('- No recordings included in this export (tap Start Recording in any stage before exporting).');
  }

  if (Array.isArray(report?.error_bank_open) && report.error_bank_open.length) {
    lines.push('', '## Open Error Bank (Priority Review Next Round)');
    for (const e of report.error_bank_open) {
      lines.push(`- ${e.label} ${e.ipa || ''} (source: ${e.source}, misses: ${e.misses}, streak: ${e.streak}/2)`);
    }
  }

  const unseenEntries = Object.entries(report?.unseen_marks || {});
  if (unseenEntries.length) {
    lines.push('', '## Pseudoword Decoding Log');
    for (const [k, v] of unseenEntries) {
      lines.push(`- ${k}: ${v === 'clean' ? '✓ Clean' : '? Needs Review'}`);
    }
  }

  const dictEntries = Object.entries(report?.dictation_results || {});
  if (dictEntries.length) {
    lines.push('', '## Blind Dictation Log');
    for (const [k, v] of dictEntries) {
      const status = v?.correct === true ? '✓ Correct' : v?.correct === false ? '✗ Missed' : 'Revealed';
      lines.push(`- ${k}: ${status}${v?.typed ? ` (typed: ${v.typed})` : ''}`);
    }
  }

  return lines.join('\n') + '\n';
}

// v20.8.0 (Tracks 30, 35, 36): Zero-Text Native A/B Calibration & 14-Day Anti-Bloat ROI Pruning
export function buildNativeCalibrationChecklist(watchWords = []) {
  return (watchWords || []).map((w) => ({
    word: String(w || '').trim(),
    step1_zero_text_blind: 'Listen 4x audio-only before revealing spelling (prevents orthographic lock-in).',
    step2_kokoro_vs_native_ab: 'Compare Kokoro baseline (A) vs YouGlish/Podcast/IELTS clip (B) for weak forms & falling Wh-intonation.',
    step3_pronunciation_text_off: 'Keep captions/text strictly OFF during accent/shadowing drills.',
  }));
}

export function evaluate14DayModuleRoi(moduleStats = []) {
  return (moduleStats || []).map((m) => {
    const active = Number(m.activeDays14d || 0);
    const netNew = Number(m.netNewMastered14d || 0);
    const unassisted = Number(m.unassistedPassRate || 0);
    const friction = Number(m.frictionRatio || 0);
    if (active === 0 || (netNew === 0 && unassisted < 0.5 && friction > 0.35)) {
      return { module: m.module, disposition: 'SUNSET', reason: '14-day inactivity or zero unassisted transfer' };
    }
    if (friction > 0.3 || (netNew === 0 && active >= 10)) {
      return { module: m.module, disposition: 'DEESCALATE', reason: 'High overhead or plateau: reduce frequency/fields' };
    }
    return { module: m.module, disposition: 'KEEP', reason: 'Positive unassisted transfer & lean friction' };
  });
}
