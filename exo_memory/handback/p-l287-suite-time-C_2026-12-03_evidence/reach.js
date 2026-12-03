// reach.js: pane C, L287 step 1. Joins rows.json (the TAP's rows by file) with sets2_ccd7791.json (each harness's map) and the files changed in
// 2406936..ccd7791. A set is REACHED, DIRECT, when a changed file is the harness, a file its anchors sit in, or one of its inner tests (named, or required);
// REACHED, CLOSURE, when a changed file is in the static require closure of the harness, its inner tests and its anchored files. Seconds are the set's rows'
// summed duration_ms in the TAP (f4df27f, 0.4.42's suite but for one anchor and the version files). Writes table.md and reach.json.
'use strict';
const fs = require('fs'), { execFileSync } = require('child_process'), G = 'C:/Users/zackn/Downloads/t180-track-builder';
const R = require('./rows.json'), S = require('./sets2_ccd7791.json');
const changed = execFileSync('git', ['-C', G, 'diff', '--name-only', '2406936', 'ccd7791'], { encoding: 'utf8' }).trim().split('\n');
const sec = (f) => R.filter((r) => r.file === f).reduce((a, r) => a + (r.ms || 0), 0) / 1000, nrows = (f) => R.filter((r) => r.file === f).length;
const total = R.reduce((a, r) => a + (r.ms || 0), 0) / 1000;
const rows = S.map((s) => {
  const testsInClosure = s.closure.filter((f) => /\.test\.js$/.test(f));
  const direct = new Set([s.harness, ...s.anchoredSource.map(([f]) => f), ...s.inner, ...testsInClosure]);
  const clo = new Set([...s.closure, ...s.anchoredSource.map(([f]) => f), ...s.anchoredTests.map(([f]) => f), ...direct]);
  const dHit = changed.filter((f) => direct.has(f)), cHit = changed.filter((f) => clo.has(f));
  return { set: s.harness, rows: nrows(s.harness), s: sec(s.harness), source: s.anchoredSource.map(([f]) => f), inner: [...new Set([...s.inner, ...testsInClosure])].filter((f) => f !== s.harness), dHit, cHit, closureN: clo.size };
}).sort((a, b) => b.s - a.s);
const mut = rows.reduce((a, r) => a + r.s, 0), dS = rows.filter((r) => r.dHit.length).reduce((a, r) => a + r.s, 0), cS = rows.filter((r) => r.cHit.length).reduce((a, r) => a + r.s, 0);
fs.writeFileSync('reach.json', JSON.stringify({ changed, rows, mut, dS, cS, total }, null, 1));
const md = [];
md.push(`changed in 2406936..ccd7791: ${changed.length} files: ${changed.join(', ')}`);
md.push(`mutation sets ${rows.length}, rows ${rows.reduce((a, r) => a + r.rows, 0)}, seconds ${mut.toFixed(0)} of ${total.toFixed(0)} summed (${(100 * mut / total).toFixed(1)}%)`);
md.push(`reached DIRECT: ${rows.filter((r) => r.dHit.length).length} sets, ${dS.toFixed(0)} s = ${(100 * dS / mut).toFixed(1)}% of the mutation seconds; saved ${(mut - dS).toFixed(0)} s`);
md.push(`reached CLOSURE: ${rows.filter((r) => r.cHit.length).length} sets, ${cS.toFixed(0)} s = ${(100 * cS / mut).toFixed(1)}% of the mutation seconds; saved ${(mut - cS).toFixed(0)} s`);
md.push('');
md.push('| set (harness) | rows | s | guards: files its anchors sit in | inner tests it runs | 0.4.43 direct | 0.4.43 closure only |');
md.push('|---|---|---|---|---|---|---|');
const b = (f) => f.replace(/^.*\//, '');
for (const r of rows) md.push(`| ${r.set} | ${r.rows} | ${r.s.toFixed(0)} | ${r.source.join(', ')} | ${r.inner.map(b).join(', ')} | ${r.dHit.map(b).join(', ') || '-'} | ${r.cHit.filter((f) => !r.dHit.includes(f)).map(b).join(', ') || '-'} |`);
fs.writeFileSync('table.md', md.join('\n') + '\n'); console.log(md.slice(0, 5).join('\n'));
for (const r of rows) console.log(`${r.set.padEnd(45)} ${String(r.rows).padStart(4)} ${r.s.toFixed(0).padStart(5)} s  D:${r.dHit.map(b).join(',') || '-'}  C:${r.cHit.map(b).join(',') || '-'}`);
