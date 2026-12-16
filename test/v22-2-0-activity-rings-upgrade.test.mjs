import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeStreakMilestone,
  buildRingNudgeCopy,
  createHomeRingsWidget
} from '../p2-flagship-v21.mjs';

function makeMockDocument() {
  class MockEl {
    constructor(tag, ns = null) {
      this.tagName = tag;
      this.namespaceURI = ns;
      this.children = [];
      this.attrs = {};
      this.dataset = {};
      this.hidden = false;
      this.disabled = false;
      this._text = '';
      this._class = '';
      this._listeners = {};
      this.style = {
        _vars: {},
        setProperty(k, v) { this._vars[k] = String(v); },
        getPropertyValue(k) { return this._vars[k] || ''; }
      };
      this.classList = {
        add: (...cls) => {
          const s = new Set(this._class.split(/\s+/).filter(Boolean));
          for (const c of cls) s.add(c);
          this._class = [...s].join(' ');
        },
        remove: (...cls) => {
          const s = new Set(this._class.split(/\s+/).filter(Boolean));
          for (const c of cls) s.delete(c);
          this._class = [...s].join(' ');
        },
        toggle: (c, force) => {
          const s = new Set(this._class.split(/\s+/).filter(Boolean));
          const has = s.has(c);
          const next = force === undefined ? !has : Boolean(force);
          if (next) s.add(c); else s.delete(c);
          this._class = [...s].join(' ');
          return next;
        },
        contains: c => this._class.split(/\s+/).filter(Boolean).includes(c)
      };
    }
    get className() { return this._class; }
    set className(v) { this._class = String(v || ''); }
    get textContent() {
      if (this.children.length === 0) return this._text;
      return this._text + this.children.map(c => c.textContent).join('');
    }
    set textContent(v) {
      this._text = String(v ?? '');
      this.children = [];
    }
    append(...nodes) {
      for (const n of nodes) if (n) this.children.push(n);
    }
    appendChild(n) {
      if (n) this.children.push(n);
      return n;
    }
    setAttribute(k, v) {
      this.attrs[k] = String(v);
      if (k === 'class') this._class = String(v);
    }
    getAttribute(k) { return this.attrs[k] ?? null; }
    addEventListener(ev, fn) {
      if (!this._listeners[ev]) this._listeners[ev] = [];
      this._listeners[ev].push(fn);
    }
    click() {
      for (const fn of (this._listeners.click || [])) fn({ target: this });
    }
    findAll(pred, out = []) {
      if (pred(this)) out.push(this);
      for (const c of this.children) c.findAll(pred, out);
      return out;
    }
    findOne(pred) {
      return this.findAll(pred)[0] || null;
    }
  }
  return {
    createElement: tag => new MockEl(tag),
    createElementNS: (ns, tag) => new MockEl(tag, ns)
  };
}

test('computeStreakMilestone computes landmark hits and countdown proximity', () => {
  const m24 = computeStreakMilestone(24);
  assert.equal(m24.nextMilestone, 30);
  assert.equal(m24.daysToNext, 6);
  assert.equal(m24.isMilestoneToday, false);
  assert.equal(m24.badgeText, '6d to 30');

  const m30 = computeStreakMilestone(30);
  assert.equal(m30.isMilestoneToday, true);
  assert.equal(m30.badgeText, '30d milestone');

  const m0 = computeStreakMilestone(0);
  assert.equal(m0.nextMilestone, 7);
  assert.equal(m0.daysToNext, 7);
});

test('buildRingNudgeCopy applies Small-Area Hypothesis and focused-ring copy', () => {
  // Output at 84% is closest to closing (>=50%)
  const n1 = buildRingNudgeCopy({ reviewPct: 100, inputPct: 60, outputPct: 84 });
  assert.equal(n1.actionKey, 'output');
  assert.equal(n1.closed, false);
  assert.match(n1.text, /16% left to close Output/);

  // Focused closed ring
  const n2 = buildRingNudgeCopy({ reviewPct: 100, inputPct: 60, outputPct: 84 }, 'review');
  assert.equal(n2.actionKey, null);
  assert.equal(n2.closed, true);
  assert.match(n2.text, /Review ring closed/);

  // All 3 closed
  const n3 = buildRingNudgeCopy({ reviewPct: 100, inputPct: 100, outputPct: 100 });
  assert.equal(n3.actionKey, null);
  assert.equal(n3.closed, true);
  assert.match(n3.text, /All 3 rings closed today/);

  // All under 50%
  const n4 = buildRingNudgeCopy({ reviewPct: 20, inputPct: 0, outputPct: 0 });
  assert.equal(n4.actionKey, 'review');
  assert.match(n4.text, /Review at 20%/);
});

test('createHomeRingsWidget renders 3-band Apple layout, honest Today ring, 7d/14d toggle, day drawer, and zero CJK', () => {
  const prevDoc = globalThis.document;
  globalThis.document = makeMockDocument();
  try {
    const history14 = Array.from({ length: 14 }, (_, i) => ({
      dateKey: `2026-12-${String(i + 3).padStart(2, '0')}`,
      shortDate: `12-${String(i + 3).padStart(2, '0')}`,
      mins: i === 13 ? 12 : (i % 3 === 0 ? 0 : 25),
      events: i % 3 === 0 ? 0 : 18,
      label: i === 13 ? 'Today' : String(i + 3).padStart(2, '0'),
      today: i === 13
    }));
    const week7 = history14.slice(-7);
    let dispatchedAction = null;

    const widget = createHomeRingsWidget(
      { reviewPct: 100, inputPct: 60, outputPct: 84, overallPct: 81 },
      week7,
      {
        streak: 24,
        totalDays: 24,
        historyDays14: history14,
        onRingAction: k => { dispatchedAction = k; }
      }
    );

    assert.ok(widget, 'widget created');
    assert.equal(widget.className, 'yd-rings-card');

    // Zero CJK characters anywhere in widget text
    assert.doesNotMatch(widget.textContent, /[\u4e00-\u9fff]/);

    // SVG correctness: gradientUnits=userSpaceOnUse, pathLength=100, zero <filter>
    const grads = widget.findAll(el => el.tagName === 'linearGradient');
    assert.equal(grads.length, 3);
    for (const g of grads) assert.equal(g.getAttribute('gradientUnits'), 'userSpaceOnUse');
    assert.equal(widget.findAll(el => el.tagName === 'filter').length, 0);
    const arcs = widget.findAll(el => el.classList.contains('yd-ring-arc'));
    assert.equal(arcs.length, 3);
    for (const a of arcs) assert.equal(a.getAttribute('pathLength'), '100');

    // Lap-over tip cap only for closed ring (Review=100%)
    const tipCaps = widget.findAll(el => el.classList.contains('yd-ring-tip-cap'));
    assert.equal(tipCaps.length, 1);

    // Honest Today ring reflects overallPct (81%), not falsely 100%
    const todayCell = widget.findOne(el => el.dataset.today === '1');
    assert.ok(todayCell);
    const todayRing = todayCell.findOne(el => el.classList.contains('yd-micro-ring'));
    assert.equal(todayRing.style.getPropertyValue('--p'), '81');

    // Bidirectional row focus + nudge deep link
    const outRow = widget.findOne(el => el.getAttribute('data-ring-key') === 'output');
    outRow.click();
    assert.equal(widget.dataset.focus, 'output');
    const nudge = widget.findOne(el => el.classList.contains('yd-ring-nudge'));
    assert.match(nudge.textContent, /16% left to close Output/);
    nudge.click();
    assert.equal(dispatchedAction, 'output');

    // Tap Today cell -> opens inline day drawer
    const drawer = widget.findOne(el => el.classList.contains('yd-day-drawer'));
    assert.equal(drawer.hidden, true);
    todayCell.click();
    assert.equal(drawer.hidden, false);
    assert.match(drawer.textContent, /Today · 12 min/);
    assert.match(drawer.textContent, /Rev 100% · In 60% · Out 84%/);

    // Toggle 7d -> 14d
    const rangeBtns = widget.findAll(el => el.classList.contains('yd-range-btn'));
    assert.equal(rangeBtns.length, 2);
    assert.equal(widget.findAll(el => el.classList.contains('yd-micro-day')).length, 7);
    rangeBtns[1].click();
    assert.equal(widget.findAll(el => el.classList.contains('yd-micro-day')).length, 14);
  } finally {
    globalThis.document = prevDoc;
  }
});

test('styles.css includes html[data-theme="night"] parity, reduced-motion guard, and zero SVG filter jank', () => {
  const css = fs.readFileSync(path.resolve('styles.css'), 'utf8');
  assert.match(css, /html\[data-theme="night"\] \.yd-rings-card/);
  assert.match(css, /html\[data-theme="night"\] \.yd-day-drawer/);
  assert.match(css, /html\[data-theme="night"\] \.yd-ring-nudge/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(css, /stroke-dasharray:\s*100 100/);
  assert.doesNotMatch(css, /body\[data-theme="night"\] \.yd-rings/);
});
