/**
 * YanDao v20.8.28 — Pure-Additive Root ES Module
 * Two-Stage Dormant Wakeup Discovery (Male/Female Dialogue Context -> Guess -> Reveal -> Delayed Quiz)
 * Inspired by GitHub open-source immersion workflows:
 * - asbplayer (subtitle-synced dialogue line replay)
 * - Ecattea/COCA-English-Anki-Deck ("Guess -> Check -> Refine" contextual discovery before testing)
 * - Lute / LinguaCafe (never test dormant words cold without context)
 */

import { matchesTargetWordOrInflection, maskTargetWordInText } from './vocab.mjs';

export function isDormantWakeupTask(task) {
  if (!task || typeof task !== 'object') return false;
  const tier = String(task.priorityTier || task.priority_tier || '').toUpperCase();
  const group = String(task.batchGroup || task.batch_group || '');
  return tier.includes('T2') || tier.includes('WAKEUP') || /唤醒|wakeup/i.test(group);
}

export function isStubbornLeechTask(task) {
  if (!task || typeof task !== 'object') return false;
  const tier = String(task.priorityTier || task.priority_tier || '').toUpperCase();
  const lapses = Number(task.lapses || 0);
  return tier.startsWith('T0') || tier.includes('LEECH') || lapses >= 2;
}

export function isDialogueDiscoveryTask(task) {
  return isDormantWakeupTask(task) || isStubbornLeechTask(task);
}

function isPlaceholderExampleText(text) {
  const s = String(text || '').trim();
  if (!s) return true;
  return /In everyday conversation,\s*using\s+['"][^'"]+['"]\s+accurately makes your point much clearer/i.test(s)
    || /We ran into the word\s+['"][^'"]+['"]\s+during today's conversation/i.test(s);
}

function extractFallbackExampleFromTask(task) {
  if (!task || typeof task !== 'object') return '';
  const direct = [task.postAnswerExample, task.archivedExample, task.archived_example, task.example_en, task.example]
    .map(v => String(v || '').trim())
    .find(v => v && !isPlaceholderExampleText(v));
  if (direct) return direct;
  const exp = String(task.explanationEn || task.explanation_en || '').trim();
  const mExp = exp.match(/Original example:\s*(.+)$/i);
  if (mExp && mExp[1] && !isPlaceholderExampleText(mExp[1])) return mExp[1].trim();
  const prompt = String(task.prompt || '').trim();
  const mPrompt = prompt.match(/Sentence:\s*(.+)$/i);
  if (mPrompt && mPrompt[1]) {
    const word = String(task.target || task.word || '').trim();
    const filled = word ? mPrompt[1].trim().replace(/_{3,}/g, word) : mPrompt[1].trim();
    if (!isPlaceholderExampleText(filled)) return filled;
  }
  return '';
}

export function buildWakeupDialogueTurns(task) {
  if (!task || typeof task !== 'object') return [];
  const custom = task.wakeupDialogues || task.wakeup_dialogues || task.dialogues;
  if (Array.isArray(custom) && custom.length >= 1) {
    // Support flat [{speaker, text}] turn arrays as well as nested [{title, lines:[...]}]
    const isFlatTurns = custom.every(item => item && typeof item === 'object' && !Array.isArray(item.lines) && typeof item.text === 'string');
    if (isFlatTurns) {
      const flatLines = custom.map((ln, li) => {
        const spRaw = String(ln.speaker || '').trim();
        const isFemale = /^(f|female|👩)/i.test(spRaw) || (!/^(m|male|👨)/i.test(spRaw) && li % 2 === 1);
        return {
          speaker: spRaw.length > 2 ? spRaw : (isFemale ? '👩 Speaker B' : '👨 Speaker A'),
          gender: ln.gender || (isFemale ? 'female' : 'male'),
          text: String(ln.text || '').trim(),
        };
      }).filter(ln => ln.text && !isPlaceholderExampleText(ln.text));
      if (flatLines.length > 0) {
        const altRaw = String(task.secondExample || task.second_example || task.contextExample || task.sentence || '').trim();
        const altClean = isPlaceholderExampleText(altRaw) ? '' : altRaw;
        const word = String(task.target || task.word || '').trim();
        const out = [{ title: 'Dialogue 1 · Everyday Context (guess from context first)', lines: flatLines }];
        if (altClean) {
          out.push({
            title: 'Dialogue 2 · Hear It from Another Angle',
            lines: [
              { speaker: '👩 Speaker B', gender: 'female', text: `Can you give me another quick example with "${word}"?` },
              { speaker: '👨 Speaker A', gender: 'male', text: altClean },
            ],
          });
        }
        return out;
      }
    } else {
      const nested = custom.slice(0, 2).map((d, idx) => ({
        title: d.title || `Dialogue Context ${idx + 1}`,
        lines: (Array.isArray(d.lines) ? d.lines : []).map((ln, li) => ({
          speaker: ln.speaker || (li % 2 === 0 ? '👨 Speaker A' : '👩 Speaker B'),
          gender: ln.gender || (li % 2 === 0 ? 'male' : 'female'),
          text: String(ln.text || '').trim(),
        })).filter(ln => ln.text && !isPlaceholderExampleText(ln.text)),
      })).filter(d => d.lines.length > 0);
      if (nested.length > 0) return nested;
    }
  }

  const word = String(task.target || task.word || '').trim();
  const example = extractFallbackExampleFromTask(task);
  const cleanExample = example || (word ? `We ran into the word "${word}" during today's conversation.` : '');
  const rawAlt = String(task.secondExample || task.second_example || task.contextExample || task.sentence || '').trim();
  const altExample = isPlaceholderExampleText(rawAlt) ? '' : rawAlt;
  const hasDistinctAlt = Boolean(altExample && altExample.toLowerCase() !== cleanExample.toLowerCase());

  const d1 = {
    title: 'Dialogue 1 · Everyday Context (guess from context first)',
    lines: [
      { speaker: '👨 Speaker A', gender: 'male', text: cleanExample },
      { speaker: '👩 Speaker B', gender: 'female', text: `Right — notice how "${word}" fits the mood of that scene.` },
    ],
  };
  const d2 = {
    title: 'Dialogue 2 · Hear It from Another Angle',
    lines: hasDistinctAlt
      ? [
          { speaker: '👩 Speaker B', gender: 'female', text: `Can you give me another quick example with "${word}"?` },
          { speaker: '👨 Speaker A', gender: 'male', text: altExample },
        ]
      : [
          { speaker: '👩 Speaker B', gender: 'female', text: `Wait — how do you pronounce "${word}", and what clue gives it away?` },
          { speaker: '👨 Speaker A', gender: 'male', text: `Say "${word}" aloud once, picture the scene above, then tap reveal to check.` },
        ],
  };
  return [d1, d2];
}

function appendHighlightedWordText(parent, text, targetWord) {
  const raw = String(text || '');
  const w = String(targetWord || '').trim();
  if (!w) {
    parent.textContent = raw;
    return;
  }
  const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(${escaped}\\w*)`, 'gi');
  const parts = raw.split(re);
  parts.forEach((part, idx) => {
    if (!part) return;
    if (idx % 2 === 1) {
      const mk = document.createElement('mark');
      mk.className = 'yd-wakeup-mark';
      mk.textContent = part;
      parent.append(mk);
    } else {
      parent.append(document.createTextNode(part));
    }
  });
}

export function extractTaskIpa(task) {
  if (!task || typeof task !== 'object') return '';
  return String(task.ipa || task.phonetic || task.pronunciation || task.usIpa || '').trim();
}

export function createWakeupDialogueDiscoveryCard(task, { onSpeakLine, onSpeakSequence, onStopSpeech, onCompleteDiscovery, onSkipToQuiz } = {}) {
  if (typeof document === 'undefined' || !task) return null;
  const word = String(task.target || task.word || '').trim();
  const dialogues = buildWakeupDialogueTurns(task);
  const meaning = String(task.targetSense || task.target_sense || task.meaningZh || task.definition || '').trim();

  const wrap = document.createElement('section');
  wrap.className = 'panel yd-wakeup-dialogue-card';

  const eye = document.createElement('div');
  eye.className = 'eyebrow';
  eye.textContent = isStubbornLeechTask(task) ? '🔥 Leech Breakthrough · Step 1: Dialogue Re-encoding (tested later)' : '🌙 Dormant Wakeup · Step 1: Listen & Guess in Context (tested later)';

  const title = document.createElement('h2');
  title.textContent = word || 'Wakeup Word';

  const ipaText = extractTaskIpa(task);
  let ipaEl = null;
  if (ipaText) {
    ipaEl = document.createElement('div');
    ipaEl.className = 'yd-wakeup-ipa';
    ipaEl.textContent = ipaText;
  }

  const hint = document.createElement('p');
  hint.className = 'tiny subtle';
  hint.textContent = 'Don\'t blind-guess a rusty word: listen to both short dialogues, infer the highlighted word from context, then reveal to check. You\'ll be tested on it again in a few cards.';

  if (ipaEl) wrap.append(eye, title, ipaEl, hint);
  else wrap.append(eye, title, hint);

  let activeSpeakIdx = -1;
  const lineNodes = [];
  const allLines = [];

  dialogues.forEach(dlg => {
    const dBox = document.createElement('div');
    dBox.className = 'yd-dialogue-box';
    const dTitle = document.createElement('div');
    dTitle.className = 'tiny subtle';
    dTitle.style.fontWeight = '700';
    dTitle.style.marginBottom = '4px';
    dTitle.textContent = dlg.title;
    dBox.append(dTitle);

    dlg.lines.forEach(ln => {
      const idx = allLines.length;
      allLines.push(ln);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = `yd-dialogue-line ${ln.gender === 'female' ? 'is-female' : 'is-male'}`;
      const sp = document.createElement('span');
      sp.className = 'yd-dialogue-speaker';
      sp.textContent = ln.speaker;
      const txt = document.createElement('span');
      txt.className = 'yd-dialogue-text';
      appendHighlightedWordText(txt, ln.text, word);
      row.append(sp, txt);
      row.addEventListener('click', () => {
        lineNodes.forEach((n, i) => n.classList.toggle('is-active', i === idx));
        if (typeof onSpeakLine === 'function') onSpeakLine(ln.text, ln.gender);
      });
      lineNodes.push(row);
      dBox.append(row);
    });
    wrap.append(dBox);
  });

  const audioBar = document.createElement('div');
  audioBar.className = 'row wrap';
  audioBar.style.marginTop = '8px';

  let playingAll = false;
  let seqRunId = 0;
  const playAllBtn = document.createElement('button');
  playAllBtn.type = 'button';
  playAllBtn.className = 'btn secondary small-btn';
  playAllBtn.textContent = '🔊 Play Both Dialogues';
  playAllBtn.addEventListener('click', async () => {
    if (playingAll) {
      seqRunId++;
      playingAll = false;
      playAllBtn.textContent = '🔊 Play Both Dialogues';
      lineNodes.forEach(n => n.classList.remove('is-active'));
      if (typeof onStopSpeech === 'function') onStopSpeech();
      return;
    }
    const myRun = ++seqRunId;
    playingAll = true;
    playAllBtn.textContent = '⏹ Stop Audio';
    const highlightLine = idx => {
      if (myRun !== seqRunId) return;
      activeSpeakIdx = idx;
      lineNodes.forEach((n, j) => n.classList.toggle('is-active', j === idx));
    };
    try {
      if (typeof onSpeakSequence === 'function') {
        await onSpeakSequence(allLines.map(ln => ln.text), highlightLine, () => myRun !== seqRunId);
      } else if (typeof onSpeakLine === 'function') {
        for (let i = 0; i < allLines.length; i++) {
          if (myRun !== seqRunId) break;
          highlightLine(i);
          await Promise.resolve(onSpeakLine(allLines[i].text, allLines[i].gender));
        }
      }
    } finally {
      if (myRun === seqRunId) {
        playingAll = false;
        playAllBtn.textContent = '🔊 Play Both Dialogues';
      }
    }
  });

  const playWordBtn = document.createElement('button');
  playWordBtn.type = 'button';
  playWordBtn.className = 'btn ghost small-btn';
  playWordBtn.textContent = '🔊 Pronounce Word';
  playWordBtn.addEventListener('click', () => {
    if (typeof onSpeakLine === 'function') onSpeakLine(word, 'female');
  });

  audioBar.append(playAllBtn, playWordBtn);
  wrap.append(audioBar);

  // Guess -> Check -> Refine reveal box
  const revealBox = document.createElement('div');
  revealBox.className = 'yd-wakeup-reveal-box';
  revealBox.hidden = true;
  const meaningEl = document.createElement('p');
  meaningEl.className = 'lead';
  meaningEl.textContent = meaning ? `💡 Core meaning: ${meaning}` : '💡 Anchor the meaning to the dialogue clues above—you\'ll verify it shortly!';
  revealBox.append(meaningEl);

  const afterActions = document.createElement('div');
  afterActions.className = 'row wrap';
  afterActions.style.marginTop = '8px';

  const gotItBtn = document.createElement('button');
  gotItBtn.type = 'button';
  gotItBtn.className = 'btn primary';
  gotItBtn.textContent = '✅ Got it → Test me later';
  gotItBtn.addEventListener('click', () => {
    if (typeof onCompleteDiscovery === 'function') onCompleteDiscovery({ guessed: true });
  });

  const missedBtn = document.createElement('button');
  missedBtn.type = 'button';
  missedBtn.className = 'btn secondary';
  missedBtn.textContent = '🔁 Missed it → Lock in & retest later';
  missedBtn.addEventListener('click', () => {
    if (typeof onCompleteDiscovery === 'function') onCompleteDiscovery({ guessed: false });
  });

  afterActions.append(gotItBtn, missedBtn);
  revealBox.append(afterActions);

  const preActions = document.createElement('div');
  preActions.className = 'row wrap';
  preActions.style.marginTop = '12px';

  const revealBtn = document.createElement('button');
  revealBtn.type = 'button';
  revealBtn.className = 'btn primary';
  revealBtn.textContent = '👁️ Reveal Meaning';
  revealBtn.addEventListener('click', () => {
    revealBox.hidden = false;
    preActions.hidden = true;
  });

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.className = 'btn ghost small-btn';
  skipBtn.textContent = '⚡ I know this word—quiz me now';
  skipBtn.addEventListener('click', () => {
    if (typeof onSkipToQuiz === 'function') onSkipToQuiz();
  });

  preActions.append(revealBtn, skipBtn);
  wrap.append(preActions, revealBox);
  return wrap;
}

function extractTaskMeaningText(t) {
  if (!t || typeof t !== 'object') return '';
  return String(t.targetSense || t.target_sense || t.meaningZh || t.meaning_zh || t.definitionEn || t.definition || '').trim();
}

function deterministicShuffle(list, seedStr = '') {
  const arr = list.slice();
  let seed = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    seed ^= seedStr.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * v20.8.36 Anti-Spoiler Immediate Test:
 * When the learner JUST saw the target word on the Wakeup Discovery card and clicks
 * "⚡ I know this word—quiz me now", NEVER serve a contextual_cloze where the target word
 * itself is one of the 4 choices (0-effort spoiler). Flip to a genuine Meaning-Match
 * quiz using 3 real distractor meanings from the pack!
 */
export function buildAntiSpoilerMeaningQuizTask(task, allTasks = []) {
  if (!task || typeof task !== 'object') return task;
  const target = String(task.target || task.word || '').trim();
  const options = Array.isArray(task.options) ? task.options : [];
  const optionsLeakTarget = Boolean(target && options.some(o => matchesTargetWordOrInflection(o?.text, target)));
  if (!optionsLeakTarget && task.type === 'meaning_match') return task;

  const targetMeaning = extractTaskMeaningText(task);
  if (!target || !targetMeaning) return task;

  const pool = [];
  const seen = new Set([targetMeaning.toLowerCase()]);
  for (const other of (Array.isArray(allTasks) ? allTasks : [])) {
    if (!other || other.id === task.id) continue;
    if (String(other.target || '').trim().toLowerCase() === target.toLowerCase()) continue;
    const m = extractTaskMeaningText(other);
    if (!m || seen.has(m.toLowerCase())) continue;
    seen.add(m.toLowerCase());
    pool.push({ text: m, word: String(other.target || '').trim() });
  }
  if (pool.length < 3) return task;

  const distractors = deterministicShuffle(pool, `${task.id || target}:dist`).slice(0, 3);
  const rawChoices = deterministicShuffle(
    [{ text: targetMeaning, isCorrect: true, gloss: target }, ...distractors.map(d => ({ text: d.text, isCorrect: false, gloss: d.word }))],
    `${task.id || target}:opts`
  );
  const letters = ['A', 'B', 'C', 'D'];
  const nextOptions = rawChoices.map((c, idx) => ({
    id: letters[idx],
    text: c.text,
    gloss: c.gloss || '',
  }));
  const correctIds = nextOptions.filter((_, idx) => rawChoices[idx].isCorrect).map(o => o.id);

  return {
    ...task,
    type: 'meaning_match',
    typeLabel: 'ANTI-SPOILER · MEANING RECALL',
    prompt: `Choose the meaning that accurately matches "${target}" (no word-pick spoiler).`,
    options: nextOptions,
    correctOptionIds: correctIds,
    antiSpoilerTransformed: true,
  };
}

/**
 * v20.8.36 Anti-Spoiler Delayed Retest:
 * When a word returns 6 items after Wakeup Discovery, avoid repeating the exact
 * dialogue sentence verbatim if a meaning cue is available — test Meaning -> Word
 * so the learner must retrieve the word from semantic memory rather than sentence echo.
 */
export function buildAntiSpoilerDelayedRetestTask(task) {
  if (!task || typeof task !== 'object') return task;
  const target = String(task.target || task.word || '').trim();
  if (task.type === 'contextual_cloze') {
    const meaning = extractTaskMeaningText(task);
    if (meaning) {
      return {
        ...task,
        typeLabel: 'DELAYED RECALL · MEANING TO WORD',
        prompt: `Choose the word that matches this meaning (delayed recall without dialogue echo):
Meaning: ${meaning}`,
        antiSpoilerDelayed: true,
      };
    }
  }
  if (!target) return task;
  const options = Array.isArray(task.options) ? task.options : [];
  const optionsLeakTarget = options.some(o => matchesTargetWordOrInflection(o?.text, target));
  const isPureWordToMeaning = !optionsLeakTarget && [
    'meaning_match', 'definition_match', 'definition_recognition',
    'synonym_match', 'context_meaning', 'contextual_inference'
  ].includes(String(task.type || '').trim());
  if (isPureWordToMeaning) return task;

  const nextPrompt = typeof task.prompt === 'string' && matchesTargetWordOrInflection(task.prompt, target)
    ? maskTargetWordInText(task.prompt, target, '______')
    : task.prompt;
  const nextContext = typeof task.context === 'string' && matchesTargetWordOrInflection(task.context, target)
    ? maskTargetWordInText(task.context, target, '______')
    : task.context;
  if (nextPrompt === task.prompt && nextContext === task.context) return task;
  return {
    ...task,
    ...(nextPrompt !== task.prompt ? { prompt: nextPrompt } : {}),
    ...(nextContext !== task.context ? { context: nextContext } : {}),
    antiSpoilerDelayed: true,
  };
}
