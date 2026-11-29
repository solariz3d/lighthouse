// sum642.js: summarise prof642 outputs. usage: node sum642.js out1.json [out2.json ...]
// Per drag (2 = rolling, 3 and 4 = early; 1 = the warm-up), over its 60 moves: the move's ms (median, p95), and per move the mean of bankPlan's asks, hits, misses kept,
// misses not frozen, the frozenDown walk's ms (all, on misses kept, on misses not frozen, on hits), the objects it newly walked, planOf's ms, the freeze's ms, bankPlan's ms;
// and frozenDown's share of the move: sum(fd ms) / sum(move ms), and the same at the p95 moves (the moves at or above the drag's p95).
'use strict';
const fs = require('fs');
const q = (xs, p) => { const s = xs.slice().sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const r = (x, d = 3) => +x.toFixed(d);
for (const f of process.argv.slice(2)) {
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  console.log(JSON.stringify({ file: f.split(/[\\/]/).pop(), ratio: r(o.ratio), rollingP95: r(o.rollingP95, 2), earlyP95: o.earlyP95.map((x) => r(x, 2)) }));
  for (const D of [2, 3, 4]) {
    const M = o.moves.filter((m) => m.drag === D); if (!M.length) continue;
    const mean = (k) => M.reduce((a, m) => a + m[k], 0) / M.length, sum = (k, xs = M) => xs.reduce((a, m) => a + m[k], 0);
    const p95 = q(M.map((m) => m.ms), 0.95), top = M.filter((m) => m.ms >= p95);
    console.log(JSON.stringify({ drag: D === 2 ? 'rolling' : 'early' + (D - 2), moves: M.length, msMedian: r(q(M.map((m) => m.ms), 0.5)), msP95: r(p95),
      perMove: { asked: r(mean('asked'), 2), hit: r(mean('hit'), 2), missKept: r(mean('missKept'), 2), missUnfrozen: r(mean('missUnfrozen'), 2), fdVisited: r(mean('fdVisited'), 1),
        fdMs: r(mean('fdNs')), fdMsKept: r(mean('fdNsKept')), fdMsUnfrozen: r(mean('fdNsUnfrozen')), fdMsHit: r(mean('fdNsHit')), planMs: r(mean('planNs')), freezeMs: r(mean('freezeNs')), bankPlanMs: r(mean('bpNs')) },
      fdShare: r(sum('fdNs') / sum('ms'), 4), fdShareAtP95Moves: r(sum('fdNs', top) / sum('ms', top), 4), bankPlanShare: r(sum('bpNs') / sum('ms'), 4),
      movesWithAnyAsk: M.filter((m) => m.asked > 0).length, maxAskedInAMove: Math.max(...M.map((m) => m.asked)) }));
  }
}
