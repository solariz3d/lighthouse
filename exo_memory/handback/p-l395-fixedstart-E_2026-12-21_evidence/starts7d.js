// L395 fixedstart (E): every fresh start per builder seat in the usage ledger since a cutoff. A start is a request whose context
// (in + cache_read + cache_create) is under half the seat's previous request, or the seat's first row. No model call.
//   node starts7d.js <ledger> <since ISO>     prints per seat: n, median, min, max, and the starts by day
const fs = require('fs');
const SEATS = { '6fe15f0a': 'A', '12fb81f6': 'B', '0845a868': 'C', 'a2122153': 'E', '8bcb0f46': 'O', '6e6e002c': 'P' };
const [ledger, since] = process.argv.slice(2); if (!since) { console.error('usage: starts7d.js <ledger> <since ISO>'); process.exit(2); }
const prev = {}, starts = {};
for (const l of fs.readFileSync(ledger, 'utf8').split('\n')) {
  if (!l) continue; let v; try { v = JSON.parse(l); } catch { continue; }
  const L = SEATS[(v.seat || '').slice(0, 8)]; if (!L || v.kind !== 'turn' || v.t < since) continue;
  const ctx = (v.in || 0) + (v.cache_read || 0) + (v.cache_create || 0); if (!ctx) continue;
  if (prev[L] === undefined || ctx < prev[L] / 2) (starts[L] = starts[L] || []).push({ t: v.t, ctx, model: v.model });
  prev[L] = ctx;
}
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const out = {};
for (const [L, a] of Object.entries(starts).sort()) {
  const c = a.map((x) => x.ctx), byDay = {};
  for (const x of a) (byDay[x.t.slice(5, 10)] = byDay[x.t.slice(5, 10)] || []).push(x.ctx);
  out[L] = { n: a.length, median: med(c), min: Math.min(...c), max: Math.max(...c), byDayMedian: Object.fromEntries(Object.entries(byDay).map(([d, v]) => [d, med(v) + ' (' + v.length + ')'])), models: [...new Set(a.map((x) => x.model))] };
}
console.log(JSON.stringify(out, null, 1));
