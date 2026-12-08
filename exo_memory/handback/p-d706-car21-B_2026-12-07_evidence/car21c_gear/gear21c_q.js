// node gear21c_q.js <rec dir> <car data dir>: per engaged gear on the AI car's road rows (not airborne, wheels over 20 rad/s, clutch in),
// the overall ratio the script's rpm implies (rpm / wheel rpm) over the game's own overall ratio for that gear (drivetrain.ini).
// prints quotients and counts only: no ratio, no position
const fs = require('fs'), path = require('path');
const [dir, data] = [process.argv[2], process.argv[3]];
const ini = fs.readFileSync(path.join(data, 'drivetrain.ini'), 'utf8');
const sec = name => { const m = ini.split(/\r?\n\[/).find(s => s.replace(/^\[/, '').startsWith(name + ']')); return m || ''; };
const val = (s, k) => { const m = s.match(new RegExp('^\s*' + k + '\s*=\s*([-0-9.]+)', 'mi')); return m ? +m[1] : NaN; };
const G = sec('GEARS'), fin = val(G, 'FINAL');
const game = {}; for (let g = 1; g <= 6; g++) game[g] = val(G, 'GEAR_' + g) * fin;
const files = fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort();
let cols = null; const q = {};
const ARM = { 1: 'v3g', 2: 'v3', 3: 'gear', 4: 'ped', 5: 'c21' };
for (const f of files) for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const p = line.split('\t');
  if (p[0] === 'H' && p[1] === 'cols_S') cols = p[2].split(',');
  else if (p[0] === 'S' && cols && p[2] === '1') {
    const o = {}; cols.forEach((c, j) => o[c] = +p[j + 1]);
    const w = (o.wv0 + o.wv1 + o.wv2 + o.wv3) / 4;
    if (o.ground === -1 || w < 20 || o.rpm <= 0 || o.clutch < 0.99 || !(o.gear >= 1)) continue;
    const k = ARM[o.p217] + ' rec gear ' + o.gear;
    (q[k] = q[k] || []).push(o.rpm / (w * 60 / (2 * Math.PI)) / game[o.gear]);
  }
}
process.stdout.write('game ratios read: ' + Object.values(game).filter(Number.isFinite).length + ' of 6\n');
for (const k of Object.keys(q).sort()) {
  const a = q[k].sort((x, y) => x - y);
  process.stdout.write(`${k}: n ${a.length}, script rpm / game ratio: median ${a[a.length >> 1].toFixed(3)}, p5 ${a[Math.floor(a.length * .05)].toFixed(3)}, p95 ${a[Math.floor(a.length * .95)].toFixed(3)}\n`);
}
