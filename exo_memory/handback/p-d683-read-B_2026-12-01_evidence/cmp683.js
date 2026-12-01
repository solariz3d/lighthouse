// cmp683.js (pane B, D683 read, item 1): the export (q1.js: every file hashed whole) and the preview's edge (prev683.js: every chunk hashed whole), base 3e4c4e4 against
// the branch 0dfbee3, each pair on the tracks both sides hold. The export's marker file (.t180b-builder.json, its `written` time) is counted apart.
//   node cmp683.js <dir with q1/ and pv/>
'use strict';
const path = require('path'), dir = process.argv[2];
const L = (p) => require(path.join(dir, p));
const isMarker = (n) => /\.t180b-builder\.json$/.test(n);
const EXPORT = [['q1/base_none', 'q1/tip_none', 'export, no knobs: base vs branch'], ['q1/base_explicit', 'q1/tip_explicit', 'export, today\'s values written: base vs branch'],
  ['q1/base_none', 'q1/base_none_again', 'time control: base vs base'], ['q1/tip_none', 'q1/tip_thin', 'red control: branch none vs underside 1.4999'], ['q1/tip_none', 'q1/tip_flat', 'red control: branch none vs slope 0']];
for (const [A, B, label] of EXPORT) {
  const a = new Map(L(A).map((r) => [r.id, r])), b = new Map(L(B).map((r) => [r.id, r]));
  const t = { tracks: 0, built: 0, refusedBoth: 0, refusedOne: [], files: 0, equal: 0, markerOnly: 0, differ: 0, differTracks: [] };
  for (const [id, x] of a) {
    const y = b.get(id); if (!y) continue; t.tracks++;
    if (x.refused || y.refused) { if (x.refused && y.refused && x.refused === y.refused) t.refusedBoth++; else t.refusedOne.push(id); continue; }
    t.built++; const fa = x.files || {}, fb = y.files || {}; let dif = false;
    for (const n of new Set([...Object.keys(fa), ...Object.keys(fb)])) { t.files++; if (fa[n] && fb[n] && fa[n].sha === fb[n].sha) t.equal++; else if (isMarker(n)) t.markerOnly++; else { t.differ++; dif = true; } }
    if (dif) t.differTracks.push(id);
  }
  console.log(label, JSON.stringify(t));
}
const PREVIEW = [['pv/base_none', 'pv/tip_none', 'preview edge, no knobs: base vs branch'], ['pv/base_explicit', 'pv/tip_explicit', 'preview edge, today\'s values written: base vs branch'], ['pv/tip_none', 'pv/tip_flat', 'red control: branch none vs slope 0']];
for (const [A, B, label] of PREVIEW) {
  let a, b; try { a = new Map(L(A).map((r) => [r.id, r])); b = new Map(L(B).map((r) => [r.id, r])); } catch (e) { console.log(label, 'NOT RUN', e.message.slice(0, 80)); continue; }
  const t = { tracks: 0, laid: 0, failedBoth: 0, failedOne: [], chunks: 0, equal: 0, differ: 0, differTracks: [], laneSame: 0 };
  for (const [id, x] of a) {
    const y = b.get(id); if (!y) continue; t.tracks++;
    if (x.error || y.error) { if (x.error && y.error && x.error === y.error) t.failedBoth++; else t.failedOne.push(id); continue; }
    t.laid++; if (x.lane === y.lane) t.laneSame++; let dif = x.chunks.length !== y.chunks.length;
    for (let i = 0; i < Math.max(x.chunks.length, y.chunks.length); i++) { t.chunks++; if (x.chunks[i] === y.chunks[i]) t.equal++; else { t.differ++; dif = true; } }
    if (dif) t.differTracks.push(id);
  }
  console.log(label, JSON.stringify(t));
}
// the checker (val683.js): red, amber, info, lap and jumps hashed whole
for (const [A, B, label] of [['val/base_none', 'val/tip_none', 'checker with pass clearance, no knobs: base vs branch'], ['val/tip_none', 'val/tip_deep', 'red control: branch none vs underside 3 m']]) {
  let a, b; try { a = new Map(L(A).map((r) => [r.id, r])); b = new Map(L(B).map((r) => [r.id, r])); } catch (e) { console.log(label, 'NOT RUN', e.message.slice(0, 80)); continue; }
  const t = { tracks: 0, checked: 0, empty: 0, failedBoth: 0, failedOne: [], same: 0, differ: 0, differTracks: [] };
  for (const [id, x] of a) {
    const y = b.get(id); if (!y) continue; t.tracks++;
    if (x.error || y.error) { if (x.error && y.error && x.error === y.error) t.failedBoth++; else t.failedOne.push(id); continue; }
    if (x.empty && y.empty) { t.empty++; continue; }
    t.checked++; if (JSON.stringify(x.h) === JSON.stringify(y.h)) t.same++; else { t.differ++; t.differTracks.push(`${id} ${JSON.stringify(x.n)}->${JSON.stringify(y.n)}`); }
  }
  console.log(label, JSON.stringify(t));
}
