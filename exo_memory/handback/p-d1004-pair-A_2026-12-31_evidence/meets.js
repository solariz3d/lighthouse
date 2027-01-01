// meets.js <run> ...: how often the two came within 9 m (and had been more than 14 m apart before), where, who was ahead, when they touched, the times round
const { execFileSync } = require('child_process'), fs = require('fs');
for (const r of process.argv.slice(2)) {
  const L = execFileSync('node', ['pairread.js', 'runs/' + r, '0.1'], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter((l) => /^[0-9.]+ \|/.test(l)).map((l) => { const p = l.split('|').map((x) => x.trim().split(/\s+/).map(Number)); return { t: p[0][0], r1: p[1][0], r2: p[2][0], on: p[3][0], side: +String(l.split('by').pop().split('|').pop()).trim().split(/\s+/)[1] }; });
  let inn = false, M = []; for (const q of L) { const d = Math.abs(q.on); if (!inn && d < 9) { inn = true; M.push({ from: q.t, row: q.r1, to: q.t, close: 99 }); } if (inn) { const m = M[M.length - 1]; if (d < 9) m.to = q.t; m.close = Math.min(m.close, d); if (d > 14) inn = false; } }
  console.log(`${r}: met ${M.length} times: ${M.map((m) => `${m.from}-${m.to} s row ${m.row} (nearest ${m.close.toFixed(1)})`).join(' | ')}`);
  const dir = `runs/${r}/rec/`; let e, c, go = null; const h = {};
  for (const f of fs.readdirSync(dir).sort()) for (const l of fs.readFileSync(dir + f, 'utf8').split('\n')) { const x = l.split('\t'); if (x[1] === 'cols_S') c = x[2].trim().split(','); if (x[1] === 'cols_E') e = x[2].trim().split(','); else if ((x[0] === 'S' || x[0] === 'A') && go === null && x[2] === '1' && +x[1 + c.indexOf('kmh')] > 10) go = +x[1]; else if (x[0] === 'E' && go !== null) { const k = x[1 + e.indexOf('kind')]; if (/lap/i.test(k)) console.log('  ', l.slice(0, 160)); if (/coll/i.test(k) && x[1 + e.indexOf('car')] === '1') { const b = (+x[1 + e.indexOf('t')] - go).toFixed(0); h[b] = (h[b] || 0) + 1; } } }
  console.log('   touches by second', JSON.stringify(h));
}
