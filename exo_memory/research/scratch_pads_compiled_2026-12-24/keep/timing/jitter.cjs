'use strict';
/* jitter.cjs (seat O, a one-off for the hitches): how late this process's own 1 ms timer comes round, for some seconds. Every turn later than 4 ms is
 * written with its time: [epoch ms, ms late]. With "normal" it runs at normal priority, else at whatever it was started with.
 *   node jitter.cjs <seconds> <out.json> [normal] */
const fs = require('fs'), os = require('os');
const secs = Number(process.argv[2] || 30), out = process.argv[3], normal = process.argv[4] === 'normal';
if (normal) os.setPriority(0);
const origin = Date.now() - performance.now(), late = [], t0 = performance.now(); let last = t0, n = 0;
const turn = () => { const t = performance.now(), gap = t - last; last = t; n++; if (gap > 5) late.push([+(origin + t).toFixed(1), +(gap - 1).toFixed(1)]);
  if (t - t0 < secs * 1000) setTimeout(turn, 1); else fs.writeFileSync(out, JSON.stringify({ priority: os.getPriority(), turns: n, late })); };
setTimeout(turn, 1);
