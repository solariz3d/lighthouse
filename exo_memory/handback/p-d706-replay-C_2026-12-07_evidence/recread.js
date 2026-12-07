'use strict';
// recread.js (pane C, D706 replay, scratch): E's harness record, one car's A frames, every column as a number (NaN where not a
// number). The header (cols_S) is read wherever it appears. Throws when a record has no header or no frame of that car.
const fs = require('fs'), path = require('path');
function readRec(dir, car = '1', keep = null) {
  const files = fs.readdirSync(dir).filter((n) => /^rec_\d+\.tsv$/.test(n)).sort();
  if (!files.length) throw new Error('no rec_*.tsv in ' + dir);
  let ix = null; const F = [];
  for (const f of files) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
    const c = l.split('\t');
    if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
    if (c[0] !== 'A' || !ix || c[ix.car] !== car) continue;
    const q = {};
    for (const k of keep || Object.keys(ix)) if (k !== 'car') q[k] = ix[k] === undefined ? NaN : +c[ix[k]];
    F.push(q);
  }
  if (!ix) throw new Error('no cols_S header in ' + dir);
  if (!F.length) throw new Error('no frames of car ' + car + ' in ' + dir);
  return F;
}
module.exports = { readRec };
