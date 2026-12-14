// L366 S0 (E): regroup base.cjs's per-seat rows (usage.js names a pane "pane X") into build / hub / other, and per landed change
'use strict';
const f = process.argv[2], j = JSON.parse(require('fs').readFileSync(f, 'utf8'));
const K = ['input', 'output', 'cacheWrite', 'cacheRead'], z = () => ({ calls: 0, input: 0, output: 0, cacheWrite: 0, cacheRead: 0 });
const g = { build: z(), hub: z(), other: z() }, cls = (s) => (/^pane [A-EOP]$/.test(s) ? 'build' : /^(MAIN|LIBRARIAN)$/.test(s) ? 'hub' : 'other');
const c = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const row = (k, s) => `| ${k} | ${c(s.calls)} | ${c(s.input)} | ${c(s.output)} | ${c(s.cacheWrite)} | ${c(s.cacheRead)} | ${c(K.reduce((a, x) => a + s[x], 0))} |`;
console.log(`${j.label}: ${j.window.join(' → ')} (${j.hours} h)\n| seat | calls | input | output | cache write | cache read | all four |\n|---|---|---|---|---|---|---|`);
for (const [k, s] of Object.entries(j.seats).sort((a, b) => a[0].localeCompare(b[0]))) { console.log(row(k, s)); const G = g[cls(k)]; G.calls += s.calls; for (const x of K) G[x] += s[x]; }
for (const k of ['build', 'hub', 'other']) console.log(row(`**${k}**`, g[k]));
const T = z(); for (const k of ['build', 'hub', 'other']) { T.calls += g[k].calls; for (const x of K) T[x] += g[k][x]; } console.log(row('**all**', T));
const turns = Object.values(j.hubTurns).reduce((a, t) => a + t.turns, 0), m = j.merges.builder.length + j.merges.lighthouse.length;
console.log(`hub turns ${turns} (${Object.entries(j.hubTurns).map(([k, t]) => k + ' ' + t.turns).join(', ')}); merges: builder ${j.merges.builder.length}, lighthouse ${j.merges.lighthouse.length}`);
if (m) { const all = K.reduce((a, x) => a + T[x], 0); console.log(`per landed change: hub turns ${(turns / m).toFixed(1)}; all tokens ${c(all / m)}; hub tokens ${c(K.reduce((a, x) => a + g.hub[x], 0) / m)}; output ${c(T.output / m)}; tokens without cache read ${c((all - T.cacheRead) / m)}`); }
