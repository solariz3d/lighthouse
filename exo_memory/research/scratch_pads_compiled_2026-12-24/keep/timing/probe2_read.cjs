// reads a probe2 folder again: each burst of the app's processor time, and the longest frame gap and latest timer round it
const fs = require('fs'), path = require('path'), dir = process.argv[2];
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1] : 0; };
const F = JSON.parse(fs.readFileSync(path.join(dir, 'frames.json'), 'utf8')), L = fs.readFileSync(path.join(dir, 'cpuwatch.csv'), 'utf8').replace(/^\uFEFF/, '').trim().split(/\r?\n/).slice(1).map((l) => l.split(',').map(Number));
const J = (f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { return null; } }, jn = J('jitter_normal.json'), jo = J('jitter_own.json');
const bursts = []; for (let i = 1; i < L.length; i++) { const d = L[i][1] - L[i - 1][1]; if (d >= 100) bursts.push({ from: L[i - 1][0], to: L[i][0], ms: d }); }
const m = med(F.map((r) => r[1])), t0 = F[0][0], t1 = F[F.length - 1][0], sec = (t) => ((t - t0) / 1000).toFixed(2);
console.log(`frames ${F.length}, median gap ${m.toFixed(1)} ms, from ${new Date(t0).toISOString()} for ${((t1 - t0) / 1000).toFixed(1)} s; bursts in the reader's whole span: ${bursts.length}`);
const worst = (list, a, b) => { let w = null; for (const r of list) if (r[0] >= a && r[0] <= b && (!w || r[1] > w[1])) w = r; return w; };
const inSpan = bursts.filter((b) => b.from > t0 + 100 && b.to < t1 - 100); let hit = 0; const rows = [];
for (const b of inSpan) { const w = worst(F, b.from - 20, b.to + 60), n = jn && worst(jn.late, b.from - 20, b.to + 60), o = jo && worst(jo.late, b.from - 20, b.to + 60); if (w && w[1] > m + 8) hit++;
  rows.push(`${sec(b.from)}s app +${b.ms.toFixed(0)} ms | longest frame gap round it ${w ? w[1].toFixed(1) : '-'} ms${w ? ` (at ${(w[0] - b.from).toFixed(0)} ms)` : ''} | latest timer: normal ${n ? n[1] : '-'}, this priority ${o ? o[1] : '-'}`); }
console.log(rows.join('\n')); console.log(`bursts inside the frames' span: ${inSpan.length}; with a frame gap over median + 8 (${(m + 8).toFixed(1)} ms) round them: ${hit}`);
const long = F.filter((r) => r[1] > m + 8), near = long.filter((r) => inSpan.some((b) => r[0] >= b.from - 20 && r[0] <= b.to + 60));
console.log(`long frame gaps: ${long.length}, of which ${near.length} round a burst; the others at ${long.filter((r) => !near.includes(r)).map((r) => `${sec(r[0])}s ${r[1].toFixed(0)}ms`).join(', ')}`);
// what a usual window of the same width holds, for comparison: the longest gap in 300 windows of 100 ms not round a burst
const usual = []; for (let k = 0; k < 300; k++) { const a = t0 + 200 + (t1 - t0 - 400) * k / 300; if (inSpan.some((b) => a + 100 >= b.from - 20 && a <= b.to + 60)) continue; const w = worst(F, a, a + 100); if (w) usual.push(w[1]); }
console.log(`longest gap in a 100 ms window away from any burst: median ${med(usual).toFixed(1)} ms, 90th ${[...usual].sort((x, y) => x - y)[Math.floor(usual.length * 0.9)].toFixed(1)} ms (${usual.length} windows); round a burst: median ${med(inSpan.map((b) => (worst(F, b.from - 20, b.to + 60) || [0, 0])[1])).toFixed(1)} ms`);
