// akey.js (pane B, D680 role 3, (a)): WHY a mid-lap edit on a closed lap misses the lane cache: the lane key (edgejob.js laneInputs, read through a cache's
// `inputs`) for the unedited lap and for the re-closed lap after one Bend, entry by entry; prints the count of differing entries by kind (lane, starts, sample,
// segment, cell) and the first differing entry's kind and index. Numbers and kinds only.
//   node akey.js <tree> <t02 copy> <tool> <s0>
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const [T, F, TOOL, S0] = process.argv.slice(2);
const D = require(path.join(T, 'src/core/document.js')), J = require(path.join(T, 'app/preview/edgejob.js')), { createCoreShell } = require(path.join(T, 'app/core/coreshell.js'));
const keyOf = (doc) => { const c = J.createLaneCache(); J.runJob({ doc }, { laneCache: c }); return c.inputs; };
const same = (u, v) => { if (typeof u === 'string' || typeof v === 'string') return u === v; if (u.constructor !== v.constructor || u.length !== v.length) return false; for (let j = 0; j < u.length; j++) if (u[j] !== v[j]) return false; return true; };
(async () => {
  const doc0 = D.parse(fs.readFileSync(F, 'utf8'));
  const sh = await createCoreShell({ autosaveMs: 0 }); sh.adopt(doc0);
  sh.beginBrush({ tool: TOOL, s0: Number(S0), r: 80 }); sh.brushTo(5e-4); sh.endBrush(); await sh.brushRelease();
  const doc1 = sh.getState().history.present;
  const a = keyOf(doc0), b = keyOf(doc1);
  // the key is a flat list: a string label, then (for a cell) six arrays; name each entry by the label it follows
  const kinds = (k) => { let lab = null; return k.map((x) => { if (typeof x === 'string' && /^(lane|starts|sample|segment|cell) /.test(x)) lab = x.split(' ').slice(0, 2).join(' '); return lab; }); };
  const ka = kinds(a), kb = kinds(b), out = { tool: TOOL, s0: Number(S0), lenA: a.length, lenB: b.length, differ: {}, first: null };
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (same(a[i], b[i])) continue;
    const kind = (ka[i] || '?').split(' ')[0]; out.differ[kind] = (out.differ[kind] || 0) + 1;
    if (!out.first) {
      out.first = { i, label: ka[i], labelB: kb[i] };
      if (kind === 'starts' && typeof a[i] === 'string') {
        const A = JSON.parse(a[i].slice(7)), B = JSON.parse(b[i].slice(7));
        out.first.startS = [A[0], B[0]];
        const idx = A[1].map((x, k) => (B[1][k] && x[0] === B[1][k][0] && x[1] === B[1][k][1] ? -1 : k)).filter((k) => k >= 0);
        out.first.segmentsDiffering = idx.length; out.first.segCount = [A[1].length, B[1].length]; out.first.firstSeg = idx[0];
        out.first.idChanged = idx.filter((k) => B[1][k] && A[1][k][0] !== B[1][k][0]).length;
        out.first.lenChanged = idx.filter((k) => B[1][k] && A[1][k][1] !== B[1][k][1]).length;
      }
    }
  }
  console.log(JSON.stringify(out));
})().catch((e) => { console.error(e); process.exit(1); });
