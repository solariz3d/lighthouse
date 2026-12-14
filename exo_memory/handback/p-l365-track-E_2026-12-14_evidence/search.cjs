// L365 7b v2: search the layout's knobs for a closing design inside the test-6 make-up (sketch figures, the reader's way); prints the best few
'use strict';
const Des = require('./design.cjs');
function spec(k) { return spec0(k).map((it) => (it[0] === 'C' && typeof it[3] === 'number' ? [it[0], it[1], it[2], Math.min(175, Math.round(it[3] * k.rs)), it[4]] : it)); }
function spec0(k) {
  const fin = (dir, a) => [['C', 'L', 90, 85, a], ['S', k.trav], ['C', 'R', 180, 75, 8], ['S', k.trav], ['C', 'L', 90, 85, a]];
  const S = [['S', 180, 0], ['BIAS', k.bias], ['C', 'L', 90, 85, 7], ['S', 70]];
  if (k.kink) S.push(['C', k.kink > 0 ? 'R' : 'L', Math.abs(k.kink), 90, 5], ['S', 50], ['C', k.kink > 0 ? 'L' : 'R', Math.abs(k.kink), 90, 5], ['S', 60]);
  S.push(...fin('W', 7), ['S', 80], ['BIAS', 0], ['C', 'L', 90, 95, 6], ['S', 60]);
  if (k.f4) S.push(['C', 'L', 90, 85, 6], ['S', k.trav - 10], ['C', 'R', 180, 75, 8], ['S', k.trav - 10], ['C', 'L', 90, 85, 6]);
  S.push(['S', 140, 0], ['J', 81, 12], ['S', 160]);
  if (k.topS) S.push(['C', k.topS > 0 ? 'R' : 'L', Math.abs(k.topS), 95, 4], ['S', 60], ['C', k.topS > 0 ? 'L' : 'R', Math.abs(k.topS), 95, 4], ['S', 60]);
  S.push(['BIAS', 'Z'], ['C', 'L', 90, 90, 7], ['S', 40], ...fin('E', 7), ['S', 40], ['C', 'L', 90, 85, 7], ['S', k.trav], ['C', 'R', 180, 75, 8], ['S', k.trav], ['C', 'L', 90, 85, 6]);
  if (k.westS) S.push(['C', k.westS > 0 ? 'R' : 'L', Math.abs(k.westS), 95, 4], ['S', 40], ['C', k.westS > 0 ? 'L' : 'R', Math.abs(k.westS), 95, 4]);
  S.push(['S', 'B'], ['BIAS', 0], ['C', 'L', 'H', 90, 6], ['S', 'A']);
  if (k.f5) S.push(['C', 'L', 90, 85, 6], ['S', 60], ['C', 'R', 180, 75, 7], ['S', 60], ['C', 'L', 90, 85, 4]);
  S.push(['S', 60, 0, 'level']);
  return S;
}
const res = [], why = {}; const no = (r, x) => { why[r] = (why[r] || 0) + 1; if (!why['ex_' + r]) why['ex_' + r] = x; };
for (const rs of [1, 1.3, 1.6]) for (const kink of [0, 50, -50]) for (const topS of [0, 45, -45]) for (const westS of [0, 50, -50]) for (const f4 of [0, 1]) for (const f5 of [0, 1]) for (const trav of [60]) for (const bias of [1.4, 2.2]) {
  const k = { rs, kink, topS, westS, f4, f5, trav, bias };
  Des.SPEC.length = 0; Des.SPEC.push(...spec(k));
  let F; try { F = Des.solve(); } catch (e) { no('solve', e.message); continue; }
  if (!(F.A >= 40 && F.A <= 400 && F.B >= 40 && F.B <= 400 && Math.abs(F.Z) < 6)) { no('free', JSON.stringify({ k, A: +F.A.toFixed(0), B: +F.B.toFixed(0), Z: +F.Z.toFixed(1) })); if (F.A > 0 && F.B > 0) res.push({ k, freeOnly: true, A: +F.A.toFixed(0), B: +F.B.toFixed(0), Z: +F.Z.toFixed(1) }); continue; }
  const P = Des.plan(Des.words(Des.SPEC, F)); if (Math.hypot(P.end.x + Des.END_GAP, P.end.y, P.end.z) > 1) { no('noclose', ''); continue; }
  if (Des.crossings(P.pts).length) { no('cross', JSON.stringify(k)); continue; }
  const L = P.length + Des.END_GAP; if (L < 7900 || L > 9150) { no('len', JSON.stringify({ k, L: Math.round(L) })); continue; }
  const m = Des.metrics(P.pts);
  const score = m.share.tight - Math.max(0, m.share.straight - 23.8) * 2 - Math.abs(m.heightRange - 92) * 0.2;
  res.push({ k, F: Object.fromEntries(Object.entries(F).map(([a, b]) => [a, +b.toFixed(1)])), L: Math.round(L), m: { ...m.share, long: m.straightRunsOver224m, longest: m.longestStraightRun, h: m.heightRange, kv: m.vertCurv }, score: +score.toFixed(1) });
}
const free = res.filter((r) => r.freeOnly); const ok = res.filter((r) => !r.freeOnly); ok.sort((a, b) => b.score - a.score);
console.log('why', JSON.stringify(why).slice(0, 900)); console.log('free>0 but out of band', free.length, JSON.stringify(free.slice(0, 8)));
console.log('passing', ok.length); const res2 = ok;
for (const r of res2.slice(0, 6)) console.log(JSON.stringify(r));
