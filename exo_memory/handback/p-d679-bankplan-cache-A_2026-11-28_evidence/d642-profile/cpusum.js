// cpusum.js: self time by function name (and file) from a .cpuprofile; prints the named functions and the total. usage: node cpusum.js file.cpuprofile name1,name2,...
const p = JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')), want = new Set(process.argv[3].split(','));
const dt = new Map(); p.samples.forEach((id, i) => dt.set(id, (dt.get(id) || 0) + (p.timeDeltas[i] || 0)));
const by = {}; let total = 0;
for (const n of p.nodes) { const t = (dt.get(n.id) || 0) / 1000; total += t; const f = n.callFrame, k = f.functionName + ' ' + (f.url.split('/').pop() || ''); if (want.has(f.functionName) || want.has(k.trim())) by[k] = (by[k] || 0) + t; }
console.log(JSON.stringify({ totalMs: +total.toFixed(1), selfMs: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, +v.toFixed(1)])) }));
