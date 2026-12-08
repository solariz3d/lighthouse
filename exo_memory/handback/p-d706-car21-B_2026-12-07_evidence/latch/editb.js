// edit b's brake branch over E's record: steps where the mask carries b (2) on his braking-run rows (his brake >= 0.05), and how many
// were over the guard (v > his lowest speed over the next 300 rows); split by the engaged gear (first or not). Counts and ratios only.
const fs = require('fs'), path = require('path');
const [recDir, refFile] = process.argv.slice(2);
const ref = { v: [], brake: [] }; let hdr = false;
for (const l of fs.readFileSync(refFile, 'utf8').split(/\r?\n/)) { if (l.startsWith('row,delta')) { hdr = true; continue; } if (!hdr || !l) continue; const c = l.split(',').map(Number); ref.v[c[0]] = c[5] / 3.6; ref.brake[c[0]] = c[3]; }
const n = ref.v.length - 1;
const minAhead = (i) => { let m = Infinity; for (let k = 0; k <= 300; k++) m = Math.min(m, ref.v[((i + k - 1) % n) + 1]); return m; };
const MA = {}; for (let i = 1; i <= n; i++) if (ref.brake[i] >= 0.05) MA[i] = minAhead(i);
const H = fs.readFileSync(path.join(recDir, 'rec_0000.tsv'), 'utf8').split('\n').find((l) => l.startsWith('H\tcols_S')).split('\t')[2].split(',');
const col = (x) => H.indexOf(x) + 1;
const S = { first: { runB: 0, over: 0, best: 0, steps: 0 }, other: { runB: 0, over: 0, best: 0, steps: 0 } };
for (const f of fs.readdirSync(recDir).filter((f) => /^rec_\d+\.tsv$/.test(f)).sort()) for (const l of fs.readFileSync(path.join(recDir, f), 'utf8').split('\n')) {
  const p = l.split('\t'); if (p[0] !== 'A' || p[2] !== '1') continue;
  const g = +p[col('gear')], mask = +p[col('p218')], row = Math.round(+p[col('p205')]), v = +p[col('kmh')] / 3.6, m = +p[col('p209')];
  if (m !== 1 || !(row >= 1 && row <= n)) continue;
  const s = g === 1 ? S.first : S.other; s.steps++;
  if (Math.floor(mask / 2) % 2 === 1 && MA[row] !== undefined) { s.runB++; if (v > MA[row]) s.over++; s.best = Math.max(s.best, v / MA[row]); }
}
for (const [k, s] of Object.entries(S)) process.stdout.write(`${k === 'first' ? 'in first' : 'not in first'}: ${s.steps} mode-1 steps; on his braking-run rows with edit b on ${s.runB}; over the guard ${s.over}; best v/guard ${s.best.toFixed(2)}\n`);
