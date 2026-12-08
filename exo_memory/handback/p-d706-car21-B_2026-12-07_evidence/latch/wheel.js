// the driven wheels' own speed over the road speed, by engaged gear and speed bin (wv x radius x 3.6 / kmh); ratios only
const fs = require('fs'), path = require('path');
const [recDir, tyresIni] = process.argv.slice(2);
const t = fs.readFileSync(tyresIni, 'utf8'); let sec = null; const rad = {};
for (const l of t.split(/\r?\n/)) { const s = l.match(/^\s*\[([^\]]+)\]/); if (s) sec = s[1]; else { const m = l.replace(/;.*$/, '').match(/^\s*RADIUS\s*=\s*([\d.]+)/); if (m && (sec === 'FRONT' || sec === 'REAR')) rad[sec] = +m[1]; } }
const H = fs.readFileSync(path.join(recDir, 'rec_0000.tsv'), 'utf8').split('\n').find((l) => l.startsWith('H\tcols_S')).split('\t')[2].split(',');
const col = (x) => H.indexOf(x) + 1;
const B = {};
for (const f of fs.readdirSync(recDir).filter((f) => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(recDir, f), 'utf8').split('\n')) {
  const p = l.split('\t'); if (p[0] !== 'A' || p[2] !== '1') continue;
  const g = +p[col('gear')], kmh = +p[col('kmh')], gas = +p[col('gas')], cl = +p[col('clutch')], m = +p[col('p209')];
  if (m !== 1 || kmh < 40 || cl < 0.97 || gas < 0.5 || ![1, 2, 3, 6].includes(g)) continue;
  const fr = (Math.abs(+p[col('wv0')]) + Math.abs(+p[col('wv1')])) / 2 * rad.FRONT * 3.6 / kmh;
  const rr = (Math.abs(+p[col('wv2')]) + Math.abs(+p[col('wv3')])) / 2 * rad.REAR * 3.6 / kmh;
  const k = `gear ${g} ${Math.min(360, Math.floor(kmh / 60) * 60)}+`;
  const q = B[k] || (B[k] = { n: 0, f: [], r: [] }); q.n++; q.f.push(fr); q.r.push(rr);
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
for (const k of Object.keys(B).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) { const q = B[k]; if (q.n >= 30) process.stdout.write(`${k} km/h (gas on, clutch in): n ${q.n}; wheel/road median front ${med(q.f).toFixed(2)}, rear ${med(q.r).toFixed(2)}\n`); }
