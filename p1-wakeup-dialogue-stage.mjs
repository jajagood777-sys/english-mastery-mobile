/**
 * YanDao v20.8.28 — Pure-Additive Root ES Module
 * Two-Stage Dormant Wakeup Discovery (Male/Female Dialogue Context -> Guess -> Reveal -> Delayed Quiz)
 * Inspired by GitHub open-source immersion workflows:
 * - asbplayer (subtitle-synced dialogue line replay)
 * - Ecattea/COCA-English-Anki-Deck ("Guess -> Check -> Refine" contextual discovery before testing)
 * - Lute / LinguaCafe (never test dormant words cold without context)
 */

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

export function buildWakeupDialogueTurns(task) {
  if (!task || typeof task !== 'object') return [];
  const custom = task.wakeupDialogues || task.wakeup_dialogues || task.dialogues;
  if (Array.isArray(custom) && custom.length >= 1) {
    return custom.slice(0, 2).map((d, idx) => ({
      title: d.title || `对话语境 ${idx + 1}`,
      lines: (Array.isArray(d.lines) ? d.lines : []).map((ln, li) => ({
        speaker: ln.speaker || (li % 2 === 0 ? '👨 男' : '👩 女'),
        gender: ln.gender || (li % 2 === 0 ? 'male' : 'female'),
        text: String(ln.text || '').trim(),
      })).filter(ln => ln.text),
    })).filter(d => d.lines.length > 0);
  }

  const word = String(task.target || task.word || '').trim();
  const example = String(task.postAnswerExample || task.archivedExample || task.example_en || '').trim();
  const cleanExample = example || (word ? `We ran into the word "${word}" during today's conversation.` : '');

  const d1 = {
    title: '对话 1 · 日常实景（先听/看语境猜词义）',
    lines: [
      { speaker: '👨 男', gender: 'male', text: cleanExample },
      { speaker: '👩 女', gender: 'female', text: `Exactly — in that situation, "${word}" captures the key point.` },
    ],
  };
  const d2 = {
    title: '对话 2 · 换个角度再听一遍',
    lines: [
      { speaker: '👩 女', gender: 'female', text: `Wait, could you explain what "${word}" means in plain English?` },
      { speaker: '👨 男', gender: 'male', text: `Think about the clue in the first sentence: "${cleanExample}"` },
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

export function createWakeupDialogueDiscoveryCard(task, { onSpeakLine, onSpeakSequence, onStopSpeech, onCompleteDiscovery, onSkipToQuiz } = {}) {
  if (typeof document === 'undefined' || !task) return null;
  const word = String(task.target || task.word || '').trim();
  const dialogues = buildWakeupDialogueTurns(task);
  const meaning = String(task.targetSense || task.target_sense || task.meaningZh || task.definition || '').trim();

  const wrap = document.createElement('section');
  wrap.className = 'panel yd-wakeup-dialogue-card';

  const eye = document.createElement('div');
  eye.className = 'eyebrow';
  eye.textContent = isStubbornLeechTask(task) ? '🔥 顽固错词破局 · 第 1 步：双人对话重编码（稍后再考）' : '🌙 沉睡词唤醒 · 第 1 步：听双人对话猜词义（稍后再考）';

  const title = document.createElement('h2');
  title.textContent = word || '沉睡唤醒词';

  const hint = document.createElement('p');
  hint.className = 'tiny subtle';
  hint.textContent = '很久没见的词别硬蒙选择题：先听两段男女对话，凭语境猜一下高亮词的意思，再点揭晓对照；稍后几题会再考你一次。';

  wrap.append(eye, title, hint);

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
  playAllBtn.textContent = '🔊 听两段对话';
  playAllBtn.addEventListener('click', async () => {
    if (playingAll) {
      seqRunId++;
      playingAll = false;
      playAllBtn.textContent = '🔊 听两段对话';
      lineNodes.forEach(n => n.classList.remove('is-active'));
      if (typeof onStopSpeech === 'function') onStopSpeech();
      return;
    }
    const myRun = ++seqRunId;
    playingAll = true;
    playAllBtn.textContent = '⏹ 停止播放';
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
        playAllBtn.textContent = '🔊 听两段对话';
      }
    }
  });

  const playWordBtn = document.createElement('button');
  playWordBtn.type = 'button';
  playWordBtn.className = 'btn ghost small-btn';
  playWordBtn.textContent = '🔊 读单词';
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
  meaningEl.textContent = meaning ? `💡 核心释义：${meaning}` : '💡 对照上面的对话线索记住它在语境里的用法，稍后选择题再检验！';
  revealBox.append(meaningEl);

  const afterActions = document.createElement('div');
  afterActions.className = 'row wrap';
  afterActions.style.marginTop = '8px';

  const gotItBtn = document.createElement('button');
  gotItBtn.type = 'button';
  gotItBtn.className = 'btn primary';
  gotItBtn.textContent = '✅ 猜中 / 看懂了 → 稍后再考';
  gotItBtn.addEventListener('click', () => {
    if (typeof onCompleteDiscovery === 'function') onCompleteDiscovery({ guessed: true });
  });

  const missedBtn = document.createElement('button');
  missedBtn.type = 'button';
  missedBtn.className = 'btn secondary';
  missedBtn.textContent = '🔁 没猜中 → 记住它，稍后再考';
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
  revealBtn.textContent = '👁️ 猜好了，揭晓词义';
  revealBtn.addEventListener('click', () => {
    revealBox.hidden = false;
    preActions.hidden = true;
  });

  const skipBtn = document.createElement('button');
  skipBtn.type = 'button';
  skipBtn.className = 'btn ghost small-btn';
  skipBtn.textContent = '⚡ 我记得这个词，直接考选择题';
  skipBtn.addEventListener('click', () => {
    if (typeof onSkipToQuiz === 'function') onSkipToQuiz();
  });

  preActions.append(revealBtn, skipBtn);
  wrap.append(preActions, revealBox);
  return wrap;
}
