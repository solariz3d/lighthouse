// extendhis.js <treeA> <treeB> <copiesDir>: pane E, L275 Q3 R4. Each core track (eq- prefix) opened through the shell from an in-memory storage over the copies, then
// Extend as shown, 100 m, at its own head (extendOptions, every field blank, head given). Prints, per track, the head's h and l (value, slope), whether the
// extend laid, and whether the document after it is the same bytes on the two trees. No name is written out: tracks are numbered as copied.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [, , TA, TB, DIR] = process.argv;
const BLANK = { turn: '', climb: '', bank: '', width: '', cup: '', edge: '', edgeR: '', widthR: '', start: '', tube: '' };
const sha = (t) => crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);
const tracks = fs.readdirSync(DIR).filter((f) => f.endsWith('.t180track')).sort((a, b) => a.replace(/^eq-/, '').localeCompare(b.replace(/^eq-/, '')));
async function one(T, f) {
  const D = require(path.join(path.resolve(T), 'src/core/document.js')), { createCoreShell } = require(path.join(path.resolve(T), 'app/core/coreshell.js')), { extendOptions } = require(path.join(path.resolve(T), 'app/core/panel.js'));
  const full = f.slice(0, -'.t180track'.length); if (!full.startsWith('eq-')) return { skip: 'not a core track' };
  const src = (n, ext) => { const p = path.join(DIR, n + ext); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; };
  const storage = { openDoc: async (n) => src(n, '.t180track'), openUndo: async (n) => src(n, '.t180undo'), saveDoc: async () => {}, saveUndo: async () => {}, listDocs: async () => [], docSavedAt: async () => null, backupDoc: async () => 'b', saveAutosave: async () => {}, clearAutosave: async () => {}, openAutosave: async () => null };
  const s = await createCoreShell({ storage, autosaveMs: 0 }); await s.open(full.slice(3));
  const d0 = s.getState().history.present;
  if (d0.closed) return { closed: true, hash: sha(JSON.stringify(d0)) };
  const E = D.endState(d0), head = E ? { h: [E.h.v, E.h.m], l: [E.l.v, E.l.m] } : null, n0 = d0.pieces.length;
  s.extend(extendOptions({ ...BLANK, length: 100, head: s.headState() }));
  const d1 = s.getState().history.present;
  return { head, laid: d1.pieces.length === n0 + 1, msg: d1.pieces.length === n0 + 1 ? null : String(s.getState().message).slice(0, 100), hash: sha(JSON.stringify(d1)) };
}
(async () => {
  let n = 0, same = 0, levelHeads = 0, levelSame = 0;
  for (const [i, f] of tracks.entries()) {
    const a = await one(TA, f), b = await one(TB, f); n++;
    const eq = JSON.stringify(a) === JSON.stringify(b); if (eq) same++;
    const level = a.head && a.head.h[1] === 0 && a.head.l[1] === 0; if (level) { levelHeads++; if (eq) levelSame++; }
    console.log(JSON.stringify({ n: i + 1, same: eq, a, ...(eq ? {} : { b }) }));
  }
  console.log(JSON.stringify({ tracks: n, same, openHeadsWithLevelOffsets: levelHeads, ofThoseSame: levelSame }));
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });
