// c275h.js <tree> <label> <copiesDir>: pane C, L275 Q3 read, C1 and C2 on his own history. Each core track (eq- prefix) of the copies is opened through the shell
// with its undo sidecar; every state from the present back to the oldest (Undo, step by step) is taken, and at each open head Extend as shown (100 m, every field
// blank) is laid in a fresh shell. Per state: the head's h and l (value, slope), the sha of the document after the Extend, and, on the new piece, l and h at its
// end minus the head's value. Tracks are numbered; no name is written out.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const T = path.resolve(process.argv[2]), LABEL = process.argv[3], DIR = process.argv[4];
const D = require(path.join(T, 'src/core/document.js'));
const { createCoreShell } = require(path.join(T, 'app/core/coreshell.js')), { extendOptions } = require(path.join(T, 'app/core/panel.js'));
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const sha = (x) => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 20);
const tracks = fs.readdirSync(DIR).filter((f) => f.endsWith('.t180track')).sort();
const src = (n, ext) => { const p = path.join(DIR, n + ext); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
const storage = { openDoc: async (n) => src(n, '.t180track'), openUndo: async (n) => src(n, '.t180undo'), saveDoc: async () => {}, saveUndo: async () => {}, listDocs: async () => [], docSavedAt: async () => null, backupDoc: async () => 'b', saveAutosave: async () => {}, clearAutosave: async () => {}, openAutosave: async () => null };
const R = (x) => Math.round(x * 1e6) / 1e6;
(async () => {
  for (const [i, f] of tracks.entries()) {
    const full = f.slice(0, -'.t180track'.length); if (!full.startsWith('eq-')) { console.log(JSON.stringify({ tree: LABEL, n: i + 1, skip: 'not a core track' })); continue; }
    const s = await createCoreShell({ storage, autosaveMs: 0 }); await s.open(full.slice(3));
    const states = [s.getState().history.present]; for (let k = 0; k < 500 && s.getState().history.past.length; k++) { s.undo(); states.push(s.getState().history.present); }
    for (const [k, d] of states.entries()) {
      if (d.closed || !d.pieces.length || d.pieces[d.pieces.length - 1].type !== 'road') { console.log(JSON.stringify({ tree: LABEL, n: i + 1, step: k, skip: d.closed ? 'closed' : 'no road head' })); continue; }
      const E = D.endState(d), head = { h: [R(E.h.v), E.h.m], l: [R(E.l.v), E.l.m] };
      const t = await createCoreShell({ autosaveMs: 0 }); t.commitDoc(d); const n0 = d.pieces.length;
      t.extend(extendOptions({ ...BLANK, length: 100, head: t.headState() }));
      const d1 = t.getState().history.present;
      if (d1.pieces.length === n0) { console.log(JSON.stringify({ tree: LABEL, n: i + 1, step: k, head, refused: String(t.getState().message).slice(0, 80) })); continue; }
      const P = d1.pieces[d1.pieces.length - 1], end = (ch) => ({ off: R(D.channelAt(P, ch, P.length).v - E[ch].v), m: R(D.channelAt(P, ch, P.length).d1) });
      console.log(JSON.stringify({ tree: LABEL, n: i + 1, step: k, head, hash: sha(d1), l: end('l'), h: end('h') }));
    }
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });
