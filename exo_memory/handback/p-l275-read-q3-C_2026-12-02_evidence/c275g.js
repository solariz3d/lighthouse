// c275g.js <tree> <label> [n]: pane C, L275 Q3 read, condition C2 (the guard). Seeded random tracks of TYPED pieces only (no Sculpt, no grab, no nudge),
// each then extended as shown (every field blank) at 100, 300 and 37 m, each from the same base. One JSON line per track: the head's h and l (value, slope),
// the sha256 of the document after each Extend (or the refusal's message). Compared between trees by c275cmp.js.
'use strict';
const path = require('path'), crypto = require('crypto');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3], N = Number(process.argv[4] || 48);
const D = require(path.join(T, 'src/core/document.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const sha = (x) => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 20);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const present = (s) => s.getState().history.present;
(async () => {
  for (let seed = 1; seed <= N; seed++) {
    const r = rng(seed * 7919), pick = (a) => a[Math.floor(r() * a.length)], maybe = (p, f) => (r() < p ? f() : '');
    const s = await createCoreShell({ autosaveMs: 0 });
    const steps = [], nP = 4 + Math.floor(r() * 6);
    for (let k = 0; k < nP; k++) {
      const length = pick([20, 37, 60, 100, 150, 250, 400, 600]), turnAs = pick(['rate', 'corner']);
      const o = { ...BLANK, length, turnAs, turn: maybe(0.6, () => Math.round((r() * 120 - 60) * 10) / 10), climb: maybe(0.4, () => Math.round((r() * 12 - 6) * 10) / 10),
        bank: maybe(0.4, () => Math.round((r() * 60 - 30) * 10) / 10), width: maybe(0.3, () => Math.round(10 + r() * 10)), cup: maybe(0.15, () => Math.round(10 + r() * 20)) };
      if (r() < 0.1) { o.turn = 0; o.climb = 0; }   // Straight
      const n0 = present(s).pieces.length, kind = r() < 0.08 && k > 0 ? 'jump' : 'extend';
      if (kind === 'jump') s.jump(extendOptions({ ...o, head: s.headState() })); else s.extend(extendOptions({ ...o, head: s.headState() }));
      steps.push([kind, present(s).pieces.length - n0, present(s).pieces.length === n0 ? String(s.getState().message).slice(0, 60) : null]);
    }
    const base = present(s); if (base.closed || !base.pieces.length) { console.log(JSON.stringify({ tree: LABEL, seed, skip: 'closed or empty' })); continue; }
    const E = D.endState(base), head = E ? { h: [E.h.v, E.h.m], l: [E.l.v, E.l.m] } : null, out = {};
    for (const len of [100, 300, 37]) {
      const t = await createCoreShell({ autosaveMs: 0 }); t.commitDoc(base);
      const n0 = present(t).pieces.length; t.extend(extendOptions({ ...BLANK, length: len, head: t.headState() }));
      out[len] = present(t).pieces.length === n0 ? 'refused: ' + String(t.getState().message).slice(0, 80) : sha(present(t));
    }
    console.log(JSON.stringify({ tree: LABEL, seed, pieces: base.pieces.length, baseHash: sha(base), head, steps, out }));
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });
