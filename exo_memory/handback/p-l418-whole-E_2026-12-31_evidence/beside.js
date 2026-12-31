// beside.js <run folder> <to row> [split rows, 300]: seconds from row 300 to a row of Thunderhead, our drive beside his lap and E-83, and by splits
const L = 'C:/consonance-scratch/e-l418/driver/real/', { ofRun, seconds } = require(L + 'lap_numbers.js'), { road } = require(L + 'hands_laps.js'), fs = require('fs');
const line = 'C:/consonance-scratch/e-l418-out/drive1/car/line/t180_', R = road(line + 'profile_thunderhead_raceway__no_dogbowls.csv', line + 'up_thunderhead_raceway__no_dogbowls.csv'), n = R.n;
const G = /G=(\S+)/.exec(fs.readFileSync('C:/consonance-scratch/e-l418-out/g.sh', 'utf8'))[1], [run, to, step = 300] = process.argv.slice(2);
// his record: [recording, t, row, off, slide, km/h, ...], several recordings; the one with a whole lap in it, by its quickest line to line
function his() {
  const by = new Map(); for (const a of JSON.parse(fs.readFileSync('C:/consonance-scratch/b-l418-out/his.json', 'utf8'))) { if (!by.has(a[0])) by.set(a[0], []); by.get(a[0]).push(a); }
  let best = null; for (const [, A] of by) { let lap = 0, last = null; const S = A.map((a) => { if (last !== null && a[2] < last - n / 2) lap++; last = a[2]; return { t: a[1], row: a[2] + lap * n, v: a[5] / 3.6 }; });
    for (let q = 0; q <= lap; q++) { const s = seconds(S, q * n + 1, (q + 1) * n); if (s !== null && (!best || s < best.s)) best = { s, S: S.filter((x) => x.row > q * n - 5 && x.row <= (q + 1) * n + 5).map((x) => ({ ...x, row: x.row - q * n })) }; } }
  if (!best) throw new Error('no whole lap in his record'); console.log('his lap, line to line: ' + best.s.toFixed(2) + ' s'); return best.S;
}
const laps = { ours: ofRun(run, R, 13), 'E-83': ofRun(G, R, 13), his: his() };
const sec = (S, a, b) => { for (let q = 0; q < 4; q++) { const s = seconds(S, a + q * n, b + q * n); if (s !== null) return s; } return NaN; }, at = (S, r) => { const s = S.find((x) => x.row % n >= r && x.row % n < r + 5); return s ? (s.v * 3.6).toFixed(0) : '-'; };
const names = Object.keys(laps), show = (a, b) => `${a}-${b}: ` + names.map((k) => `${k} ${sec(laps[k], a, b).toFixed(2)} s (${at(laps[k], a)} to ${at(laps[k], b - 5)} km/h)`).join(' | ');
console.log('ALL ' + show(300, +to)); for (let a = 300; a < +to; a += +step) console.log('  ' + show(a, Math.min(a + +step, +to)));
