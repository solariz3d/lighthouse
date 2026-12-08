// the rpm step each refused and each made shift asks, over AC's VALID_SHIFT_RPM_WINDOW; prints ratios only (no gear ratio, no window value)
const fs = require('fs'), path = require('path');
const [recDir, dtIni] = process.argv.slice(2);
const dt = fs.readFileSync(dtIni, 'utf8');
const num = (k) => { const m = dt.match(new RegExp('^\s*' + k + '\s*=\s*(-?[0-9.]+)', 'm')); if (!m) throw new Error('no ' + k); return Number(m[1]); };
const r = [0, 1, 2, 3, 4, 5, 6].map((g) => (g === 0 ? 0 : Math.abs(num('GEAR_' + g))));
const W = num('VALID_SHIFT_RPM_WINDOW'), LIM = (() => { const m = fs.readFileSync(path.join(path.dirname(dtIni), 'engine.ini'), 'utf8').match(/^\s*LIMITER\s*=\s*([0-9.]+)/m); return Number(m[1]); })();
process.stdout.write(`limiter/window ${(LIM / W).toFixed(1)}\n`);
for (let g = 1; g < 6; g++) process.stdout.write(`upshift ${g}->${g + 1} at the limiter asks an rpm drop of ${(LIM * (1 - r[g + 1] / r[g]) / W).toFixed(2)} windows\n`);
process.stdout.write(`upshift 1->6 at the limiter asks ${(LIM * (1 - r[6] / r[1]) / W).toFixed(2)} windows\n`);
const H = fs.readFileSync(path.join(recDir, 'rec_0000.tsv'), 'utf8').split('\n').find((l) => l.startsWith('H\tcols_S')).split('\t')[2].split(',');
const col = (n) => H.indexOf(n) + 1;
let prev = null; const made = [], refused = { n: 0, steps: [] };
for (const f of fs.readdirSync(recDir).filter((f) => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(recDir, f), 'utf8').split('\n')) {
  const p = l.split('\t'); if (p[0] !== 'A' || p[2] !== '1') continue;
  const x = { g: +p[col('gear')], rpm: +p[col('rpm')], req: +p[col('p220')], cl: +p[col('clutch')], m: +p[col('p209')] };
  if (prev && x.g !== prev.g && x.g >= 1 && prev.g >= 1 && x.m === 1 && prev.m === 1) made.push(`${prev.g}->${x.g} ${(Math.abs(prev.rpm * (1 - r[x.g] / r[prev.g])) / W).toFixed(2)}`);
  if (x.g === 1 && x.req === 3 && x.m === 1 && x.cl > 0.97) { refused.n++; refused.steps.push(x.rpm * (1 - r[2] / r[1]) / W); }
  prev = x;
}
process.stdout.write(`made shifts in mode 1 (rpm step asked, in windows): ${made.join('; ')}\n`);
const s = refused.steps.sort((a, b) => a - b);
process.stdout.write(`refused 1->2 (in first, second asked, clutch in): ${refused.n} steps; rpm step asked in windows: min ${s[0].toFixed(2)}, median ${s[Math.floor(s.length / 2)].toFixed(2)}, max ${s[s.length - 1].toFixed(2)}\n`);
