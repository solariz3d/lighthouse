// towcount.js (pane C, D706 emulate): frames of one car with the tow on (p207 >= 1: script_opponent.lua publishCommands, PUB_BASE + 7) and lowering (2).
// usage: CAR=1 node towcount.js <rec dir>
const fs = require('fs'), path = require('path'); const dir = process.argv[2], CAR = process.env.CAR || '1';
let ix = null, n = 0, on = 0, low = 0;
for (const f of fs.readdirSync(dir).filter((x) => /^rec_\d+\.tsv$/.test(x)).sort()) for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const c = l.split('\t'); if (c[0] === 'H' && c[1] === 'cols_S') { ix = {}; c[2].split(',').forEach((k, j) => { ix[k] = j + 1; }); continue; }
  if (c[0] !== 'A' || !ix || c[ix.car] !== CAR) continue; if (!('p207' in ix)) throw new Error('no p207 column'); n++; const t = +c[ix.p207]; if (t >= 1) on++; if (t >= 2) low++; }
console.log(`car ${CAR}: ${n} frames; tow on ${on} (${(100 * on / Math.max(n, 1)).toFixed(1)}%); lowering ${low}`);
