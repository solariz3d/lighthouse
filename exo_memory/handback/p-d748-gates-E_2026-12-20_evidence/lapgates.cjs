// hand_on graph-gate results in lap.jsonl (rows carrying `gates`), since 2026-11-20.
const fs = require('fs');
const SINCE = Date.parse('2026-11-20T00:00:00Z');
const lines = fs.readFileSync('C:/Consonance/data/lap.jsonl', 'utf8').split('\n');
const per = {}; let rows = 0, red = 0; const ex = [];
lines.forEach((l, i) => {
  if (!l.includes('"gates"')) return; const o = JSON.parse(l); if (!(o.at >= SINCE) || !o.gates) return; rows++;
  if (o.ok === false) red++;
  const gs = Array.isArray(o.gates) ? o.gates : Object.entries(o.gates).map(([k, v]) => ({ name: k, ...(typeof v === 'object' ? v : { ok: v }) }));
  for (const g of gs) {
    const name = g.name || g.gate || g.id; const ok = g.ok !== undefined ? g.ok : g.pass !== undefined ? g.pass : g.green;
    per[name] = per[name] || { green: 0, red: 0, other: 0 };
    if (ok === true) per[name].green++; else if (ok === false) { per[name].red++; ex.push(`${i + 1} ${new Date(o.at).toISOString().slice(5, 16)} ${o.lap} ${name}: ${String(g.why || g.reason || g.detail || g.note || '').slice(0, 200)}`); } else per[name].other++;
  }
});
console.log('rows', rows, 'ok:false', red); console.log(JSON.stringify(per));
if (process.argv[2]) ex.forEach(x => console.log(x));
if (process.argv[3]) { const l = lines.find(l => l.includes('"gates"')); console.log(l.slice(0, 1500)); }
