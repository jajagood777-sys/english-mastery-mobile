/**
 * YanDao v20.8.26 — Pure-Additive Root ES Module
 * All-Stories Continuous Bedtime Player:
 * - Collects all accumulated stories from data.readings (deduped)
 * - Splits each story into exact paragraph segments matching offline Kokoro IndexedDB clips
 * - Supports seamless multi-story continuous playback + Reading-page 1-tap launch button
 */

export function cleanStoryTextForSpeech(text = '') {
  return String(text || '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim();
}

export function splitStoryParagraphs(text = '') {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const parts = raw
    .split(/\n{2,}|\r\n\r\n+/)
    .map(p => cleanStoryTextForSpeech(p))
    .filter(p => p.length >= 4);
  if (parts.length) return parts;
  const single = cleanStoryTextForSpeech(raw);
  return single ? [single] : [];
}

export function buildAllStoriesPlaylist(readings = [], splitFn = splitStoryParagraphs) {
  const list = Array.isArray(readings) ? readings : [];
  const seen = new Set();
  const episodes = [];
  for (let i = 0; i < list.length; i++) {
    const rd = list[i];
    if (!rd || typeof rd !== 'object') continue;
    const rawText = String(rd.text || rd.passage || '').trim();
    if (!rawText) continue;
    const title = String(rd.storyTitle || rd.title || `Story ${i + 1}`).trim();
    const dedupKey = String(rd.id || title.toLowerCase());
    if (seen.has(dedupKey)) continue;
    seen.add(dedupKey);
    const segs = (typeof splitFn === 'function' ? splitFn(rawText) : splitStoryParagraphs(rawText))
      .map(s => cleanStoryTextForSpeech(s))
      .filter(Boolean);
    if (!segs.length) continue;
    const wordCount = rawText.split(/\s+/).filter(Boolean).length;
    episodes.push({
      id: `story:${rd.id || i + 1}`,
      readingId: rd.id || `r-${i + 1}`,
      title,
      badge: '📚 All Stories Continuous',
      source: String(rd.source || 'Saved Local Story').trim(),
      text: segs.join(' '),
      segments: segs,
      trackCount: segs.length,
      estimatedMinutes: Math.max(1, Math.round(wordCount / 145)),
      isStoryEpisode: true,
      tracksIncluded: segs.map((seg, idx) => ({
        id: `story:${rd.id || i + 1}:p${idx + 1}`,
        title: `${title} · Part ${idx + 1}`,
        text: seg,
      })),
    });
  }
  return episodes;
}

export function createAllStoriesPlayButton({ storyCount = 0, onPlayAllStories } = {}) {
  if (typeof document === 'undefined' || !storyCount) return null;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn primary small-btn yd-all-stories-play-btn';
  b.textContent = `🎧 Bedtime Play All Stories (${storyCount})`;
  if (typeof onPlayAllStories === 'function') {
    b.addEventListener('click', () => onPlayAllStories());
  }
  return b;
}
