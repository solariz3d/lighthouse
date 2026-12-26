// rec.cjs <record.json> [from s] [to s]: the spans of an opening in order: steps, worker and pipelines (joined by start), and three's own time by function
const R = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')), a = 1000 * (process.argv[3] || 0), b = 1000 * (process.argv[4] || 99), s = (x) => (x / 1000).toFixed(2);
for (const x of R.spans.filter((x) => x.kind === 'step')) console.log('step', x.name, s(x.from), s(x.to));
const w = {}; for (const x of R.spans.filter((x) => /worker/.test(x.kind))) { const k = x.kind + ' ' + x.name; w[k] = w[k] || { n: 0, from: 1e9, to: 0 }; w[k].n++; w[k].from = Math.min(w[k].from, x.from); w[k].to = Math.max(w[k].to, x.to || 0); } for (const k in w) console.log(k, w[k].n, s(w[k].from), s(w[k].to));
const names = R.made || {}, nm = (n) => { const m = /_(\d+)$/.exec(n); return (m && names[m[1]]) || n; }, g = {};
for (const x of R.spans.filter((x) => /pipeline/.test(x.kind) && x.from >= a && x.from < b)) { const k = Math.floor(x.from / 250); (g[k] = g[k] || []).push(x); }
for (const k in g) console.log('asked at', s(k * 250), g[k].length, 'ready', s(Math.min(...g[k].map((x) => x.to))), 'to', s(Math.max(...g[k].map((x) => x.to))), [...new Set(g[k].map((x) => (x.kind === 'pipeline' ? '' : 'IN FRAME ') + nm(x.name)))].slice(0, 6).join(', '));
