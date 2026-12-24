'use strict';
/* night_read.cjs: reads night.cjs's night.json again, spell by spell. One-off, seat O, L405.   node night_read.cjs <name> */
const fs = require('fs');
const res = JSON.parse(fs.readFileSync(`C:/consonance-scratch/o-l405-out/${process.argv[2]}/night.json`, 'utf8'));
const sorted = (a) => [...a].sort((x, y) => x - y), med = (a) => { const s = sorted(a), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const q = (a, p) => { const s = sorted(a); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; }, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, f = (x) => x.toFixed(2);
for (const e of res.eyes) {
  console.log(`\n== ${e.what}`);
  for (const [s, name] of [[0, 'before'], [1, 'after ']]) {
    const R = e.running[s];
    console.log(`${name} spell medians: ${R.map((r) => f(med(r.gaps))).join(' ')} | means: ${R.map((r) => f(mean(r.gaps))).join(' ')} | frames: ${R.map((r) => r.gaps.length).join(' ')}`);
    console.log(`${name} script medians: ${R.map((r) => f(med(r.script))).join(' ')} | gaps over 10 ms: ${R.map((r) => r.gaps.filter((g) => g > 10).length).join(' ')} | over 20: ${R.map((r) => r.gaps.filter((g) => g > 20).length).join(' ')}`);
    const all = R.flatMap((r) => r.gaps), H = e.hand[s];
    console.log(`${name} all gaps: p25 ${f(q(all, 0.25))} p50 ${f(q(all, 0.5))} p75 ${f(q(all, 0.75))} p90 ${f(q(all, 0.9))} p95 ${f(q(all, 0.95))} | by hand, card: p25 ${f(q(H.card, 0.25))} p50 ${f(q(H.card, 0.5))} p75 ${f(q(H.card, 0.75))}; script p50 ${f(med(H.script))}; tris ${H.triangles}`);
  }
  const d = e.hand[1].card.map((x, k) => x - e.hand[0].card[k]); console.log(`card, after less before, pair by pair: p25 ${f(q(d, 0.25))} p50 ${f(q(d, 0.5))} p75 ${f(q(d, 0.75))}; pairs with after longer: ${d.filter((x) => x > 0).length} of ${d.length}`);
  const ds = e.hand[1].script.map((x, k) => x - e.hand[0].script[k]); console.log(`script by hand, after less before: p50 ${f(med(ds))}; after longer in ${ds.filter((x) => x > 0).length} of ${ds.length}`);
}
console.log('\nnotes:', JSON.stringify(res.notes), '\nerrors:', JSON.stringify(res.errors), '\ngeometry:', JSON.stringify(res.geometry));
