// core-extra-bank-drag-cost.test.js: node --test app/test/core-extra-bank-drag-cost.test.js
// The panel half of the drag-cost fix. A review of d87ba99 found that dragging an EXTRA BANK back
// toward level on a whole-piece bank cost the panel p95 106 ms a move, 17 × the same drag with no moving first ramp ("early"), because the panel asked the core's full shortest
// (a search of 12-18 probe roads) on every move. The interim bar: that drag within 2 × the flat drag's p95. The drag is a bench's: a reported piece, p2 (1,000 m,
// −90 corner, bank 88.45, cup 15.5, width 31), a real pointer drag on the unused extra bank, 60 moves of 8 px at 16 ms, a frame after each, every move timed; "early" is the
// same piece with the bank's "early" box ticked. The ROLLING drag is the FIRST one over these values in the process: the core keeps its probes (9050da5: a 1° grid), so a
// second drag over the same bank reads them back, and that is not the drag a person feels (measured on 9050da5 with d87ba99's panel: 118 ms then 9.9 ms). An early drag runs
// first, unmeasured, so the panel's code is warm and the probe memo is not; the early drag's p95 is the better of two (noise). The bar is a ratio of two read in one process.
// The fold needs the core's one-probe answer (extend.js spanHolds, through shell.spanHolds); a core without it is a todo here, not a pass.
'use strict';

const assert = require('node:assert/strict');
const TREE = require('path').resolve(process.argv[2]);
const { createCoreShell } = require(TREE + '/app/core/coreshell.js');
const TB = require(TREE + '/src/core/turnby.js');
const DEG = Math.PI / 180;

class El {
  constructor(tag, doc) { this.tagName = tag.toUpperCase(); this.ownerDocument = doc; this.children = []; this.attrs = {}; this.style = {}; this._text = ''; this.listeners = {}; this.value = ''; this.checked = false; this.parent = null; }
  append(...k) { for (const c of k) { if (c == null) continue; const n = typeof c === 'string' ? Object.assign(new El('#text', this.ownerDocument), { _text: c }) : c; n.parent = this; this.children.push(n); } }
  replaceChildren(...k) { for (const c of this.children) c.parent = null; this.children = []; this.append(...k); }
  remove() { if (this.parent) { this.parent.children = this.parent.children.filter((c) => c !== this); this.parent = null; } }
  setAttribute(k, v) { this.attrs[k] = String(v); if (k === 'id') this.ownerDocument.ids[v] = this; }
  getAttribute(k) { return this.attrs[k]; }
  set textContent(t) { this._text = String(t); this.children = []; }
  get textContent() { return this._text + this.children.map((c) => c.textContent).join(''); }
  addEventListener(e, f, o) { (this.listeners[e] = this.listeners[e] || []).push({ f, capture: !!(o === true || (o && o.capture)) }); }
  removeEventListener(e, f) { this.listeners[e] = (this.listeners[e] || []).filter((x) => x.f !== f); }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth || 0, height: this.clientHeight || 0 }; }
  get isConnected() { return true; }
  setPointerCapture() {}
  all() { return [this, ...this.children.flatMap((c) => (c.all ? c.all() : []))]; }
  fire(type, init) { let stopped = false; const ev = { type, ...init, preventDefault() {}, stopPropagation() { stopped = true; }, stopImmediatePropagation() { stopped = true; } };
    const ls = (this.listeners[type] || []).slice(), order = ls.filter((l) => l.capture).concat(ls.filter((l) => !l.capture));
    let n = 0; for (const l of order) { if (stopped) break; n++; l.f(ev); } return n; }
}
function fakeWindow() {
  const doc = { ids: {}, listeners: {}, createElement: (t) => new El(t, doc) };
  doc.getElementById = (id) => doc.ids[id] || null;
  doc.addEventListener = (e, f) => { (doc.listeners[e] = doc.listeners[e] || []).push(f); };
  doc.removeEventListener = (e, f) => { doc.listeners[e] = (doc.listeners[e] || []).filter((x) => x !== f); };
  doc.dispatchEvent = (ev) => { for (const f of (doc.listeners[ev.type] || []).slice()) f(ev); return true; };
  const frames = [];
  const win = { CustomEvent: class { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } }, Option: class { constructor(t, v) { this.textContent = t; this.value = v; } },
    requestAnimationFrame: (f) => { frames.push(f); return frames.length; }, cancelAnimationFrame: () => {}, setTimeout: () => 0, clearTimeout: () => {} };
  doc.defaultView = win;
  return { doc, win, tick: () => { for (let i = 0; i < 3; i++) { const fs = frames.splice(0); for (const f of fs) f(0); } } };
}
const ghostOf = (L) => { const s0 = 1000, samples = []; for (let s = s0; s <= s0 + L + 1e-9; s += 2) samples.push({ s, pos: [0, 0, s], T: [0, 0, 1], L: [1, 0, 0], U: [0, 1, 0] }); return { s0, samples, segments: [], jump: false }; };
const POSE = (L) => ({ eye: [0, 0.6 * L, 1000 - 0.25 * L], target: [0, 0, 1000 + 0.5 * L], up: [0, 1, 0], fov: Math.PI / 3 });

async function mount({ pose = POSE } = {}) {
  const { doc, win, tick } = fakeWindow();
  const stage = doc.createElement('div'); stage.setAttribute('id', 'preview'); stage.clientWidth = 1200; stage.clientHeight = 800;
  const root = doc.createElement('div'), shell = await createCoreShell({ brushFn: null });
  shell.extend({ length: 1000, family: 'bowl' });   // the first piece: a 1,000 m straight
  let L = 1000; doc.addEventListener('t180:ghost-request', (e) => e.detail.reply(ghostOf(L))); doc.addEventListener('t180:view', (e) => e.detail.reply({ pose: pose(L) }));
  const panel = require(TREE + '/app/core/panel.js').mount(root, shell);
  const label = (text) => root.all().find((e) => e.tagName === 'LABEL' && e.children[0] && e.children[0].textContent === text);
  const field = (text) => { const l = label(text); assert.ok(l, `no "${text}" field`); return l.children[1]; };
  const type = (text, v) => { const f = field(text); f.value = String(v); f.oninput(); if (text === 'length m') L = Number(v); tick(); };
  const handle = (kind, side) => panel.handles.handles().find((h) => h.kind === kind && h.side === side && h.screen);
  const refusal = () => { try { TB.extendCorner(shell.getState().history.present, panel.options()); return null; } catch (e) { return `${e.code}: ${e.message}`; } };
  const changes = () => panel.options().changes || {};
  // a press at a handle and a drag of dy px (screen), released there
  const drag = (h, dx, dy) => { const s = h.screen; stage.fire('pointerdown', { clientX: s.x, clientY: s.y, pointerId: 1, button: 0 }); for (let i = 1; i <= 4; i++) stage.fire('pointermove', { clientX: s.x + dx * i / 4, clientY: s.y + dy * i / 4, pointerId: 1 }); stage.fire('pointerup', { clientX: s.x + dx, clientY: s.y + dy, pointerId: 1 }); tick(); };
  // a change made from its handle, the user's way in: the extra handle or the offer
  const make = (f, v) => {
    if (typeof panel.extraHandles === 'function') { const x = panel.extraHandles().find((e) => e.field === f && e.unused); assert.ok(x, `an extra ${f} handle`); panel.secondExtra(x.id, v); return x.from; }
    const o = panel.offersAt().find((e) => e.field === f); assert.ok(o, `an offer for ${f}`); panel.secondOffer(o, v); return o.from;
  };
  return { doc, win, tick, stage, root, shell, panel, field, type, handle, refusal, changes, drag, make, asRate: () => { const ta = root.all().find((e) => e.tagName === 'SELECT' && e.attrs['aria-label'] === 'turn and climb as'); ta.value = 'rate'; ta.onchange(); tick(); } };
}

const EXT = require(TREE + '/src/core/extend.js'), HD = require(TREE + '/app/core/handles.js');
const HAS = typeof EXT.spanHolds === 'function' ? false : 'the core does not export spanHolds yet (pane B, D642): the panel falls back to the full search';
const q95 = (xs) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(0.95 * s.length))]; };
async function his(early) {
  const p = await mount(); p.type('length m', 1000); p.type('turn °', -90); p.type('bank °', 88.45); p.type('cup °', 15.5); p.type('width m', 31);
  if (early) { const box = p.root.all().find((e) => e.tagName === 'INPUT' && e.attrs.type === 'checkbox' && e.attrs['aria-label'] === 'bank at the start'); assert.ok(box, 'the bank\'s "early" box'); box.checked = true; (box.onchange || box.onclick)(); p.tick(); }
  return p;
}
// E's drag toward level on the extra bank: ms a move, and what it ended at
function dragBack(p, step = 8) {
  const ids = p.panel.extraHandles().filter((e) => e.field === 'bank').map((e) => e.id), h = p.panel.handles.handles().find((x) => x.screen && ids.includes(x.kind));
  assert.ok(h, 'the extra bank handle is on screen');
  const s = h.screen, n = Math.hypot(s.dx, s.dy) || 1, ux = s.dx / n, uy = s.dy / n, ts = [];
  p.stage.fire('pointerdown', { clientX: s.x, clientY: s.y, pointerId: 1, button: 0 });
  for (let i = 1; i <= 60; i++) { const t0 = process.hrtime.bigint(); p.stage.fire('pointermove', { clientX: s.x - ux * step * i, clientY: s.y - uy * step * i, pointerId: 1, timeStamp: i * 16 }); p.tick(); ts.push(Number(process.hrtime.bigint() - t0) / 1e6); }
  p.stage.fire('pointerup', { clientX: s.x - ux * step * 60, clientY: s.y - uy * step * 60, pointerId: 1 }); p.tick();
  const c = (p.panel.options().changes || {}).phi;
  return { p95: q95(ts), ended: c ? +(c[0].target / DEG).toFixed(2) : null };
}


// ── pane C, L281: the measurement, appended after the row's own harness (lines 1-93 of 2406936's app/test/core-extra-bank-drag-cost.test.js, requires re-pointed to TREE).
// (1) the row's drag: 60 moves of 24 px past what fits, the rolling piece (and the early one), where it ended, and whether the core lays what the panel ended at.
// (2) the extra bank typed at T from -90 to -360 (secondExtra, the handle's own entry): what the panel keeps, and whether the core lays it (refusal null) or names a refusal.
// (3) for each laid value, 33c54aa's own test re-read by me on the built road: adapter.js bankPlan's fn against the document's phi over [mark - 250, end], the most
//     the built bank leaves the document (degrees), and the document's steepest roll (deg/m) on the change.
const A281 = require(TREE + '/src/core/adapter.js'), D281 = require(TREE + '/src/core/document.js');
function built(p) {
  let d; try { d = TB.extendCorner(p.shell.getState().history.present, p.panel.options()); } catch (e) { return { refused: `${e.code}: ${String(e.message).slice(0, 160)}` }; }
  const n = d.pieces.length, piece = d.pieces[n - 1], before = n > 1 ? d.pieces[n - 2] : null, mini = { closed: false, start: d.start, pieces: before && before.type === 'road' ? [before, piece] : [piece] };
  const plan = A281.bankPlan(mini)[mini.pieces.length - 1], fn = plan && plan.fn, c = (p.panel.options().changes || {}).phi, F = c ? c[0].from : 0;
  let worst = 0, rate = 0, prev = null;
  for (let t = Math.max(0, F - 250); t <= piece.length + 1e-9; t += 0.5) {
    const s = Math.min(t, piece.length), v = D281.channelValue(piece, 'phi', s), b = fn ? fn(s) : v; worst = Math.max(worst, Math.abs(b - v));
    if (prev !== null && s > F) rate = Math.max(rate, Math.abs(v - prev) / 0.5); prev = v;
  }
  return { laid: true, builtFn: !!fn, builtOffMaxDeg: +(worst / DEG).toFixed(4), docRollMaxDegPerM: +(rate / DEG).toFixed(4), endDeg: +(D281.channelValue(piece, 'phi', piece.length) / DEG).toFixed(3) };
}
(async () => {
  const out = { tree: TREE.split(/[\\/]/).pop() };
  // (1)
  const pe = await his(true); const early = dragBack(pe, 24); out.earlyDrag = { ended: early.ended, core: built(pe) }; pe.panel.unmount();
  const pr = await his(false); const rolling = dragBack(pr, 24);
  const msg = String(pr.shell.getState().message || '').slice(0, 200);
  out.rollingDrag = { ended: rolling.ended, core: built(pr), message: msg }; pr.panel.unmount();
  // (2)+(3)
  out.typed = [];
  for (const T of [-90, -100, -120, -130, -140, -142.55, -145, -150, -170, -200, -250, -300, -340, -359, -360]) {
    const p = await his(false), x = p.panel.extraHandles().find((e) => e.field === 'bank' && e.unused);
    if (!x) { out.typed.push({ T, note: 'no unused extra bank' }); p.panel.unmount(); continue; }
    p.panel.secondExtra(x.id, T); p.tick();
    const c = (p.panel.options().changes || {}).phi, kept = c ? { from: c[0].from, deg: +(c[0].target / DEG).toFixed(3) } : null;
    out.typed.push({ T, kept, core: built(p) }); p.panel.unmount();
  }
  console.log(JSON.stringify(out));
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });
