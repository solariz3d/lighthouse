// cmp1.js (pane B, D680 role 3, Q1): two q1.js outputs, track by track and file by file. Counts, and for a difference the track number and the file's extension only.
//   node cmp1.js <a.json> <b.json> <label>
'use strict';
const [A, B, LABEL] = process.argv.slice(2);
const a = require(A), b = require(B), byId = new Map(b.map((x) => [x.id, x]));
const c = { label: LABEL, tracks: a.length, built: 0, equal: 0, differ: 0, refusedSame: 0, refusedDiffer: 0, oneSide: 0, missing: 0, files: 0, filesEqual: 0, filesDiffer: 0, open: 0, closed: 0, diffs: [] };
for (const x of a) {
  const y = byId.get(x.id); if (!y) { c.missing++; continue; }
  if (x.refused || y.refused) { if (x.refused && y.refused) { if (x.refused === y.refused) c.refusedSame++; else { c.refusedDiffer++; c.diffs.push(`${x.id} refused ${x.refused} / ${y.refused}`); } } else { c.oneSide++; c.diffs.push(`${x.id} one side refused: ${x.refused || y.refused}`); } continue; }
  c.built++; c[x.closed ? 'closed' : 'open']++;
  const names = new Set([...Object.keys(x.files), ...Object.keys(y.files)]); let same = true;
  for (const n of names) {
    c.files++;
    const ext = n.replace(/^.*\./, '.');
    if (!x.files[n] || !y.files[n]) { same = false; c.filesDiffer++; c.diffs.push(`${x.id} ${ext} on one side only`); continue; }
    if (x.files[n].sha === y.files[n].sha) c.filesEqual++; else { same = false; c.filesDiffer++; c.diffs.push(`${x.id} ${ext} (${x.files[n].n} / ${y.files[n].n} bytes)`); }
  }
  c[same ? 'equal' : 'differ']++;
}
console.log(JSON.stringify(c));
