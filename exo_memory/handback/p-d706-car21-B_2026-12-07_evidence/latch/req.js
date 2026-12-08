// requested index (p220, Data.gear: 1 N, 2 first ... 7 sixth) against the recorded gear (car.gear: 0 N, 1 first), by stretch; the
// engaged test: rpm over the driven wheels' spin, gear 1 against gear 6, as a percent off the drivetrain's ratio (no ratio printed)
const fs = require('fs'), path = require('path');
const [recDir, dtIni] = process.argv.slice(2);
const H = fs.readFileSync(path.join(recDir, 'rec_0000.tsv'), 'utf8').split('\n').find((l) => l.startsWith('H\tcols_S')).split('\t')[2].split(',');
const col = (name) => { const k = H.indexOf(name); if (k < 0) throw new Error('no column ' + name); return k + 1; };
const C = { t: col('t'), kmh: col('kmh'), gear: col('gear'), rpm: col('rpm'), gas: col('gas'), cl: col('clutch'), row: col('p205'), m: col('p209'), mask: col('p218'), req: col('p220'), wv: [0, 1, 2, 3].map((w) => col('wv' + w)) };
const files = fs.readdirSync(recDir).filter((f) => /^rec_\d+\.tsv$/.test(f)).sort();
const joint = {}, ev = {}, R = { 1: [[], []], 6: [[], []] };
const seq = [];
for (const f of files) for (const l of fs.readFileSync(path.join(recDir, f), 'utf8').split('\n')) {
  const p = l.split('\t');
  if (p[0] === 'E' && p[2] === '1') { ev[p[3]] = (ev[p[3]] || 0) + 1; continue; }
  if (p[0] !== 'A' || p[2] !== '1') continue;
  const r = { t: +p[C.t], kmh: +p[C.kmh], g: +p[C.gear], rpm: +p[C.rpm], gas: +p[C.gas], cl: +p[C.cl], m: +p[C.m], mask: +p[C.mask], req: +p[C.req], wv: C.wv.map((k) => +p[k]) };
  seq.push(r);
  const k = `req ${r.req} / actual ${r.g}`; joint[k] = (joint[k] || 0) + 1;
  if ((r.g === 1 || r.g === 6) && r.cl > 0.97 && r.gas > 0.5 && r.kmh > 30 && r.kmh < 250) {
    const front = (Math.abs(r.wv[0]) + Math.abs(r.wv[1])) / 2, rear = (Math.abs(r.wv[2]) + Math.abs(r.wv[3])) / 2;
    if (front > 1) R[r.g][0].push(r.rpm / (front * 60 / (2 * Math.PI)));
    if (rear > 1) R[r.g][1].push(r.rpm / (rear * 60 / (2 * Math.PI)));
  }
}
for (const k of Object.keys(joint).sort()) if (joint[k] >= 50) process.stdout.write(`${k}: ${joint[k]}\n`);
process.stdout.write(`car 1 events: ${JSON.stringify(ev)}\n`);
const dt = fs.readFileSync(dtIni, 'utf8'); const num = (k) => Number((dt.match(new RegExp('^' + k + '\s*=\s*([\d.]+)', 'm')) || [])[1]);
const want = num('GEAR_1') / num('GEAR_6');
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const iqr = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s[Math.floor(s.length * 0.75)] - s[Math.floor(s.length * 0.25)]) / med(a) : NaN; };
['front', 'rear'].forEach((w, j) => process.stdout.write(`${w}: gear 1 n ${R[1][j].length} spread ${(100 * iqr(R[1][j])).toFixed(0)}%; gear 6 n ${R[6][j].length} spread ${(100 * iqr(R[6][j])).toFixed(0)}%; median ratio g1/g6 off the drivetrain's GEAR_1/GEAR_6 by ${(100 * (med(R[1][j]) / med(R[6][j]) / want - 1)).toFixed(1)}%\n`));
// the start of the run: each change of request or actual gear in the first 30 s after mode 1 begins
const s0 = seq.findIndex((r) => r.m === 1); const t0 = seq[s0].t; let pr = null, pg = null, shown = 0;
for (let k = s0; k < seq.length && seq[k].t - t0 < 30 && shown < 40; k++) { const r = seq[k]; if (r.req !== pr || r.g !== pg) { shown++; process.stdout.write(`  +${(r.t - t0).toFixed(2)} s mode ${r.m} ${r.kmh.toFixed(0)} km/h req ${r.req} actual ${r.g} rpm ${r.rpm.toFixed(0)} clutch ${r.cl.toFixed(2)} gas ${r.gas.toFixed(2)} mask ${r.mask}\n`); } pr = r.req; pg = r.g; }
