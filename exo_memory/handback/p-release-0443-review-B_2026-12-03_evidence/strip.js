// strip.js: pane C, 0.4.43 review R1e. My own comment stripper (not O's): a small JS tokenizer that keeps strings, template literals and
// regex literals (regex by the previous significant token) and drops // and /* */ comments. Each of cd630a5's changed files, at d6664bf and at
// cd630a5, stripped; then the stripped texts compared line by line; the lines that differ are printed in full.
'use strict';
const { execFileSync } = require('child_process'), G = 'C:/Users/zackn/Downloads/t180-track-builder';
const BS = String.fromCharCode(92);
function strip(s) { let o = '', i = 0, prev = ''; const n = s.length;
  while (i < n) { const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < n && s[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2); const body = s.slice(i, j + 2); o += body.replace(/[^\n]/g, ''); i = j + 2; continue; }
    if (c === '"' || c === "'" || c === '`') { let j = i + 1; while (j < n && s[j] !== c) { if (s[j] === BS) j++; j++; } o += s.slice(i, j + 1); i = j + 1; prev = 'x'; continue; }
    if (c === '/' && !/[\w)\]$]/.test(prev)) { let j = i + 1, cls = false; while (j < n && (s[j] !== '/' || cls)) { if (s[j] === BS) j++; else if (s[j] === '[') cls = true; else if (s[j] === ']') cls = false; j++; } o += s.slice(i, j + 1); i = j + 1; prev = 'x'; continue; }
    o += c; if (!/\s/.test(c)) prev = c; i++; }
  return o.split('\n').map((l) => l.replace(/\s+$/, '')); }
const files = execFileSync('git', ['-C', G, 'diff', '--name-only', 'd6664bf', 'cd630a5'], { encoding: 'utf8' }).trim().split('\n');
let eq = 0;
for (const f of files) { const a = strip(execFileSync('git', ['-C', G, 'show', `d6664bf:${f}`], { encoding: 'utf8' })), b = strip(execFileSync('git', ['-C', G, 'show', `cd630a5:${f}`], { encoding: 'utf8' }));
  const diffs = []; if (a.length !== b.length) diffs.push(`line count ${a.length} vs ${b.length}`); for (let k = 0; k < Math.max(a.length, b.length); k++) if (a[k] !== b[k]) diffs.push(`${k + 1}: - ${a[k]}\n      + ${b[k]}`);
  if (!diffs.length) eq++; console.log(`${f}: stripped ${a.length} lines, ${diffs.length ? diffs.length + ' differ' : 'byte-equal'}`); diffs.forEach((x) => console.log('   ' + x)); }
console.log(`changed files ${files.length}, byte-equal stripped ${eq}`);
