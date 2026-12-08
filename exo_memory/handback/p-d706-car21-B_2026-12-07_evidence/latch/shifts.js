// every change of car 1's recorded gear: from, to, the request, speed, rpm, gas, clutch, mode; and how long first was held after each entry
const fs = require('fs'), path = require('path');
const [recDir] = process.argv.slice(2);
const H = fs.readFileSync(path.join(recDir, 'rec_0000.tsv'), 'utf8').split('\n').find((l) => l.startsWith('H\tcols_S')).split('\t')[2].split(',');
const col = (n) => H.indexOf(n) + 1;
const C = { t: col('t'), kmh: col('kmh'), g: col('gear'), rpm: col('rpm'), gas: col('gas'), br: col('brake'), cl: col('clutch'), m: col('p209'), req: col('p220'), gr: col('ground') };
let prev = null, n = 0; const kinds = {};
for (const f of fs.readdirSync(recDir).filter((f) => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(recDir, f), 'utf8').split('\n')) {
  const p = l.split('\t'); if (p[0] !== 'A' || p[2] !== '1') continue;
  const r = {}; for (const k in C) r[k] = +p[C[k]];
  if (prev && r.g !== prev.g) {
    const k = `${prev.g}->${r.g}`; kinds[k] = (kinds[k] || 0) + 1;
    if (n++ < 70) process.stdout.write(`t ${r.t.toFixed(2)} ${k} req ${prev.req}->${r.req} ${prev.kmh.toFixed(0)} km/h rpm ${prev.rpm.toFixed(0)}->${r.rpm.toFixed(0)} gas ${prev.gas.toFixed(2)} brake ${prev.br.toFixed(2)} clutch ${prev.cl.toFixed(2)}->${r.cl.toFixed(2)} mode ${prev.m}->${r.m}\n`);
  }
  prev = r;
}
process.stdout.write(JSON.stringify(kinds) + '\n');
