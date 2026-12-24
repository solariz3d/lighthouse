'use strict';
/* states.cjs: the two states of the page's script time, read from frames already saved (no new run). One-off, seat O, L405.
 * B's still legs at the gate and the legs riding home (b-l405-out/ride/on_off.json), and my night1 spells. For each: the runs of slow (S) and fast (F)
 * frames in order, and in each state the script, the whole gap and what is left of the gap (rest). */
const fs = require('fs');
const sorted = (a) => [...a].sort((x, y) => x - y), med = (a) => { const s = sorted(a), m = s.length >> 1; return !s.length ? NaN : s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }, f = (x) => (Number.isFinite(x) ? x.toFixed(1) : '-');
const runs = (flags) => { const out = []; for (const b of flags) { const l = out[out.length - 1]; if (l && l[0] === b) l[1]++; else out.push([b, 1]); } return out.map(([b, n]) => (b ? 'S' : 'F') + n).join(' '); };
// smoothed over 5 frames, so one long frame is not a state
const smooth = (a) => a.map((_, i) => med(a.slice(Math.max(0, i - 2), i + 3)));
function show(name, gap, script, cut) {
  const sm = smooth(script), slow = sm.map((x) => x > cut), S = (b, a) => a.filter((_, i) => slow[i] === b), rest = gap.map((g, i) => g - script[i]);
  console.log(`${name}: ${script.length} frames, slow ${slow.filter(Boolean).length}; script F ${f(med(S(false, script)))} S ${f(med(S(true, script)))}; gap F ${f(med(S(false, gap)))} S ${f(med(S(true, gap)))}; rest F ${f(med(S(false, rest)))} S ${f(med(S(true, rest)))}`);
  console.log(`   ${runs(slow)}`);
}
const B = 'C:/consonance-scratch/b-l405-out/ride/on_off.json';
if (fs.existsSync(B)) { const legs = JSON.parse(fs.readFileSync(B, 'utf8')); console.log('B, on_off.json; one frame looks like', JSON.stringify(legs[0].f[0]), 'keys', Object.keys(legs[0]).join(','));
  for (const l of legs) { const gap = l.f.map((x) => x[0]), script = l.f.map((x) => x[1]); show(`${l.n} ${l.leg} ${l.what}`, gap, script, l.leg === 'gate' ? 4.5 : 14); } }
const N = 'C:/consonance-scratch/o-l405-out/night1/night.json';
if (fs.existsSync(N)) { const res = JSON.parse(fs.readFileSync(N, 'utf8')); console.log('\nO, night1');
  for (const e of res.eyes) for (const [s, side] of [[0, 'before'], [1, 'after']]) e.running[s].forEach((r, k) => show(`${e.id} ${side} spell ${k + 1}`, r.gaps, r.script.slice(0, r.gaps.length), 5.2));
  for (const e of res.eyes) for (const [s, side] of [[0, 'before'], [1, 'after']]) { const H = e.hand[s]; console.log(`${e.id} ${side} by hand, script in order: ${H.script.map((x) => x.toFixed(1)).join(' ')}`); } }
