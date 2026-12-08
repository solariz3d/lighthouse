'use strict';
// pitcount.js (scratch, pane C, D706 field packet; read only): how many AC_PIT_n boxes TH's layout carries, by E's gate286 pitBoxes,
// and the spacing of consecutive boxes. Prints counts and metres only: no names, no positions.
//   node --max-old-space-size=4096 pitcount.js <gate286.js> <tracks dir> <folder prefix> <layout>
const fs = require('fs'), path = require('path');
const [GATE, TRACKS, PREFIX, LAYOUT] = process.argv.slice(2);
if (!LAYOUT) { console.error('usage: node pitcount.js <gate286.js> <tracks dir> <folder prefix> <layout>'); process.exit(2); }
const { pitBoxes } = require(GATE);
const hits = fs.readdirSync(TRACKS).filter((n) => n.startsWith(PREFIX));
if (hits.length !== 1) { console.error(`${hits.length} track folders match the prefix, not 1`); process.exit(1); }
const pits = pitBoxes(path.join(TRACKS, hits[0]), LAYOUT);
const ks = Object.keys(pits).map(Number).sort((a, b) => a - b);
const gaps = [];
for (let i = 1; i < ks.length; i++) if (ks[i] === ks[i - 1] + 1) gaps.push(Math.hypot(...pits[ks[i]].map((v, j) => v - pits[ks[i - 1]][j])));
gaps.sort((a, b) => a - b);
const contiguous = ks.every((k, i) => k === i);
console.log(`AC_PIT boxes ${ks.length} (0..${ks.length ? ks[ks.length - 1] : '-'}, contiguous from 0: ${contiguous}); spacing of consecutive boxes min ${gaps.length ? gaps[0].toFixed(2) : '-'} m, median ${gaps.length ? gaps[gaps.length >> 1].toFixed(2) : '-'} m`);
