// analyse680opens.js (pane E, D680): rows 2 and 3 from a session's opens.jsonl, by the rules registered in p-d680-apron-timing-E_2026-11-30.md:
//   row 2, the fix: fb28063's right edge (the first answer to a dressed edge job, from the click) against 37ddc15's, per track: FASTER if one-sided exact MWU p < 0.05
//          and fb28063's median at least 20 % lower.
//   row 2, the road: road ready from the click, fb28063 against 0ba1da9, per track: SLOWER if p < 0.05 and the median more than 10 % higher.
//   row 3: per fb28063 open, did an edge job go without the set (undressed) or did more than one go; the detector's control: every 37ddc15 open's first job undressed.
// The MWU is analyse678.js's mwuGreater (B's), copied unchanged.
// usage: node analyse680opens.js <session dir> [opens file, default opens.jsonl]
'use strict';
const fs = require('fs'), path = require('path');
const [dir, file = 'opens.jsonl'] = process.argv.slice(2);   // file: opens-corrected.jsonl (rederive680.js) for the scored reading
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : null; };
function mwuGreater(x, y) {   // exact P(rank sum of y >= observed) under H0: y above x is the alternative (B's, unchanged)
  const all = [...x.map((v) => ({ v, g: 0 })), ...y.map((v) => ({ v, g: 1 }))].sort((a, b) => a.v - b.v), N = all.length;
  const r2 = new Array(N); for (let i = 0; i < N;) { let j = i; while (j + 1 < N && all[j + 1].v === all[i].v) j++; for (let k = i; k <= j; k++) r2[k] = i + j + 2; i = j + 1; }
  const obs = all.reduce((s, a, i) => s + (a.g ? r2[i] : 0), 0), m = y.length, max = r2.reduce((a, b) => a + b, 0);
  let f = Array.from({ length: m + 1 }, () => new Float64Array(max + 1)); f[0][0] = 1;
  for (const r of r2) for (let k = m; k >= 1; k--) { const a = f[k], b = f[k - 1]; for (let s = max; s >= r; s--) if (b[s - r]) a[s] += b[s - r]; }
  let tot = 0, ge = 0; for (let s = 0; s <= max; s++) { tot += f[m][s]; if (s >= obs) ge += f[m][s]; }
  return { p: ge / tot, U: obs / 2 - (m * (m + 1)) / 2, pairs: x.length * y.length };
}
const rows = fs.readFileSync(path.join(dir, file), 'utf8').trim().split(/\r?\n/).map((l) => JSON.parse(l));
const say = (s) => console.log(s);
const of = (sha, track, key) => rows.filter((r) => r.sha === sha && r.track === track && r.derived && r.derived[key] !== null && r.derived[key] !== undefined).map((r) => r.derived[key]);
const s1 = (ms) => (ms / 1000).toFixed(1);
say(`opens: ${rows.length} rows; failed or aborted: ${rows.filter((r) => r.exit !== 0 || r.failed || r.aborted).length}; timed out: ${rows.filter((r) => r.timedOut).length}; page errors: ${rows.reduce((a, r) => a + (r.errors || 0), 0)}; console errors: ${rows.reduce((a, r) => a + (r.consoleErrors || 0), 0)}; titles: ${[...new Set(rows.map((r) => r.title))].join(', ')}; min free ${Math.min(...rows.map((r) => r.minFreeGB))} GB`);
for (const track of ['t02', 'elysium']) {
  say(`\n== ${track}`);
  for (const sha of ['0ba1da9', '37ddc15', 'fb28063']) {
    const road = of(sha, track, 'roadFromClick'), edge = of(sha, track, 'dressedAnswerFromClick'), drawn = of(sha, track, 'drawnFromClick'), nav = of(sha, track, 'dressedAnswerFromNav');
    say(`${sha}: road ready ${road.map(s1).join(' / ')} s (median ${road.length ? s1(med(road)) : '-'}); right edge from the click ${edge.map(s1).join(' / ') || '-'} s (median ${edge.length ? s1(med(edge)) : '-'}); drawn ${drawn.map(s1).join(' / ') || '-'}; from navigation ${nav.map(s1).join(' / ') || '-'}`);
    const jobs = rows.filter((r) => r.sha === sha && r.track === track && r.derived).map((r) => `${r.derived.jobs} job${r.derived.jobs === 1 ? '' : 's'} (${r.derived.undressedPosts} undressed; first ${r.derived.firstPostDressed === null ? '-' : r.derived.firstPostDressed ? 'dressed' : 'UNDRESSED'} at ${r.derived.firstPostFromClick === null ? '-' : s1(r.derived.firstPostFromClick)} s; underside ${r.derived.undersideTris ?? '-'})`);
    say(`   jobs: ${jobs.join('; ')}`);
  }
  const tip = of('fb28063', track, 'dressedAnswerFromClick'), ref = of('37ddc15', track, 'dressedAnswerFromClick');
  if (tip.length && ref.length) { const t = mwuGreater(tip, ref), ratio = med(tip) / med(ref); say(`ROW 2 the fix: fb28063 ${s1(med(tip))} s against 37ddc15 ${s1(med(ref))} s, ratio ${ratio.toFixed(3)} (${((1 - ratio) * 100).toFixed(1)} % lower); one-sided p (37ddc15 above) ${t.p.toFixed(4)}: ${t.p < 0.05 && ratio <= 0.8 ? 'FASTER, by the rule' : 'NOT told faster'}`); }
  const rt = of('fb28063', track, 'roadFromClick'), rb = of('0ba1da9', track, 'roadFromClick');
  if (rt.length && rb.length) { const t = mwuGreater(rb, rt), ratio = med(rt) / med(rb); say(`ROW 2 the road: fb28063 ${s1(med(rt))} s against 0ba1da9 ${s1(med(rb))} s, ratio ${ratio.toFixed(3)}; one-sided p (fb28063 above) ${t.p.toFixed(4)}: ${t.p < 0.05 && ratio > 1.1 ? 'SLOWER, by the rule' : 'not told slower'}`); }
  const tipRows = rows.filter((r) => r.sha === 'fb28063' && r.track === track && r.derived), refRows = rows.filter((r) => r.sha === '37ddc15' && r.track === track && r.derived);
  say(`ROW 3: fb28063 opens with an undressed edge job or more than one job: ${tipRows.filter((r) => r.derived.undressedPosts > 0 || r.derived.jobs !== 1).length} of ${tipRows.length}; the control (37ddc15 first job undressed): ${refRows.filter((r) => (r.derived.controlFirstUndressed !== undefined ? r.derived.controlFirstUndressed : r.derived.firstPostDressed === false)).length} of ${refRows.length}`);
}
