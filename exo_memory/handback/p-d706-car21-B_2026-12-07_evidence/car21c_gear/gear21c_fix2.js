// node gear21c_fix.js <rec dir> <car data dir> <csp log>: edit d's drive factor on the AI car's slow geared road rows, as car21c asked
// it (his row's gear) and as the proposed fix would (his gear at the car's own speed, never above his row's), and B.bestGear's.
// Reimplements t180_b21b B.factor / B.gearing ('rule') and t180_tech lutAt / drive in JS; validates against the record's 219.
// Prints factors, counts and yes/no only: no ratio, k, limiter, torque, radius, mass, speed of his, or position.
const fs = require('fs'), path = require('path');
const [dir, data, logf] = process.argv.slice(2);
const rd = f => fs.readFileSync(path.join(data, f), 'utf8');
const iniNum = (text, section, key) => {
  let cur = null;
  for (let line of text.split(/\r?\n/)) {
    line = line.replace(/;.*$/, '');
    const s = line.match(/^\s*\[([^\]]+)\]/);
    if (s) cur = s[1];
    else if (cur === section) { const m = line.match(/^\s*([\w]+)\s*=\s*(-?[\d.]+)/); if (m && m[1] === key) return +m[2]; }
  }
  return null;
};
const lut = rd('power.lut').split(/\r?\n/).map(l => l.replace(/;.*$/, '').trim()).filter(Boolean).map(l => l.split('|').map(Number)).filter(p => p.length === 2 && p.every(Number.isFinite));
const lutAt = x => {
  if (x <= lut[0][0]) return lut[0][1];
  if (x >= lut[lut.length - 1][0]) return lut[lut.length - 1][1];
  let lo = 0, hi = lut.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (x <= lut[m][0]) hi = m; else lo = m; }
  const a = lut[lo], b = lut[hi]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
};
const peak = Math.max(...lut.map(p => p[1]));
const tyres = rd('tyres.ini'), engine = rd('engine.ini'), dt = rd('drivetrain.ini');
const radius = (iniNum(tyres, 'FRONT', 'RADIUS') + iniNum(tyres, 'REAR', 'RADIUS')) / 2;
const limiter = iniNum(engine, 'ENGINE_DATA', 'LIMITER');
const final = iniNum(dt, 'GEARS', 'FINAL');
const ratios = {}; for (let g = 2; g <= 7; g++) ratios[g] = iniNum(dt, 'GEARS', 'GEAR_' + (g - 1));
const rpmPerMs = 60 / (2 * Math.PI * radius);
const log = fs.readFileSync(logf, 'utf8');
const m = log.match(/gearing from the rule, longer than his \(k ([\d.]+)\), top at ([\d.]+) km\/h/);
const vTop = +m[2] / 3.6, his6 = ratios[7] * final;
const k = limiter / (vTop * rpmPerMs) / his6;
const G = {}; for (let g = 2; g <= 7; g++) G[g] = ratios[g] * k;
process.stdout.write(`k rebuilt from the files and the log's top speed matches the log's k to 4 places: ${k.toFixed(4) === m[1] ? 'yes' : 'NO'}\n`);
const torque = rpm => rpm > limiter ? 0 : Math.max(0, lutAt(rpm));
const factor = (g, v) => { if (g < 2) return 0; const w = Math.max(v, 0) * rpmPerMs, over = G[g] * final; return over * torque(w * over) / (his6 * Math.max(torque(w * his6), 0.25 * peak)); };
const best = v => { let b = 7, bm = -1; for (let g = 2; g <= 7; g++) { const f = factor(g, v); if (f > bm) { b = g; bm = f; } } return b; };
// his table: gear and speed per row; his top speed in each gear over the lap
const his = {}; const top = {}; const lowv = {}; let header = false;
for (const line of rd('t180_tech_ref.txt').split(/\r?\n/)) {
  if (!header) { if (line.trim() === 'row,delta,gas,brake,gear,v,e,chi,r,beta,phase,t,cov') header = true; continue; }
  const c = line.trim().split(',').map(Number); if (c.length < 6) continue;
  his[c[0]] = { gear: c[4], v: c[5] / 3.6 }; top[c[4]] = Math.max(top[c[4]] || 0, c[5] / 3.6); lowv[c[4]] = Math.min(lowv[c[4]] === undefined ? 1e9 : lowv[c[4]], c[5] / 3.6);
}
// the fix, narrowed: his row's gear, stepped down while the car is under the slowest he ever drove that gear
const stepDown = (gRow, v) => { let g = gRow; while (g > 1 && lowv[g] !== undefined && v < lowv[g]) g--; return g; };
const hisGearAt = null;
const files = fs.readdirSync(dir).filter(f => /^rec_\d+\.tsv$/.test(f)).sort();
let cols = null; const rows = [];
for (const f of files) for (const line of fs.readFileSync(path.join(dir, f), 'utf8').split(/\r?\n/)) {
  const p = line.split('\t');
  if (p[0] === 'H' && p[1] === 'cols_S') cols = p[2].split(',');
  else if (p[0] === 'S' && cols && p[2] === '1') { const o = {}; cols.forEach((c, j) => o[c] = +p[j + 1]); rows.push(o); }
}
const geared = rows.filter(o => (o.p217 === 1 || o.p217 === 3) && o.p220 > 0 && o.ground !== -1);
// validation: the record's 219 is B.factor at the ENGAGED gear (script :2208); compare on every geared road row
let ok = 0, n = 0;
for (const o of geared) { if (o.gear < 1) continue; n++; if (Math.abs(factor(o.gear + 1, o.kmh / 3.6) - o.p219) < 0.02) ok++; }
process.stdout.write(`the JS factor equals the record's 219 within 0.02 on ${ok} of ${n} geared road rows\n`);
const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[s.length >> 1].toFixed(2) : '-'; };
for (const [lo, hi] of [[0, 60], [60, 150], [150, 1e9]]) {
  const S = geared.filter(o => o.kmh >= lo && o.kmh < hi);
  if (!S.length) continue;
  const asked = S.map(o => factor(o.p220, o.kmh / 3.6));
  const prop = S.map(o => { const h = his[o.p205]; const g = stepDown(h ? h.gear : 6, o.kmh / 3.6); return factor(g + 1, o.kmh / 3.6); });
  const bg = S.map(o => factor(best(o.kmh / 3.6), o.kmh / 3.6));
  const sameReq = S.filter(o => { const h = his[o.p205]; return h && stepDown(h.gear, o.kmh / 3.6) + 1 === o.p220; }).length;
  process.stdout.write(`${lo}-${hi === 1e9 ? 'up' : hi} km/h, ${S.length} geared road rows: factor as car21c asked median ${med(asked)} (min ${Math.min(...asked).toFixed(2)}); ` +
    `his row gear stepped down median ${med(prop)} (min ${Math.min(...prop).toFixed(2)}); B.bestGear median ${med(bg)}; the fix asks the same gear as car21c on ${sameReq}\n`);
}
// on his own lap (every row at his speed), how often the fix's gear differs from his row's: the flying-lap change
let diff = 0, tot = 0;
for (const r of Object.keys(his)) { const h = his[r]; tot++; if (stepDown(h.gear, h.v) !== h.gear) diff++; }
process.stdout.write(`at his own speed on his ${tot} rows, the fix's gear differs from his row's on ${diff}\n`);
