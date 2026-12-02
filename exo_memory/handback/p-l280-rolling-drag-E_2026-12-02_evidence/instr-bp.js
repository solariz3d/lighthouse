// instr-bp.js <instr dir>: stage timers in the copy's adapter bankPlan (global.__BT, ms by stage; global.__BC counts: calls, samples, builds, val reads), each anchor once or exit 1
const fs = require('fs'), path = require('path');
const f = path.join(process.argv[2], 'src/core/adapter.js');
let s = fs.readFileSync(f, 'utf8').split(String.fromCharCode(13)).join('');
const T = (k) => `{ const __t = Number(process.hrtime.bigint()) / 1e6; global.__BT = global.__BT || {}; global.__BT['${k}'] = (global.__BT['${k}'] || 0) + __t - global.__B0; global.__B0 = __t; }`;
const C = (k, n = 1) => `(global.__BC = global.__BC || {}, global.__BC['${k}'] = (global.__BC['${k}'] || 0) + ${n})`;
const R = [
  ["function bankPlan(doc) {\n  const out =", `function bankPlan(doc) {\n  global.__B0 = Number(process.hrtime.bigint()) / 1e6; ${C('calls')};\n  const out =`],
  ["  for (const run of runs) {\n    // the run's built bank (after the carry) every BANK_DS", `  ${T('carry+runs')}\n  for (const run of runs) {\n    // the run's built bank (after the carry) every BANK_DS`],
  ["    const N = S.length; if (N < 8) continue;\n", `    const N = S.length; ${C('samples', 'N')}; ${T('sampling')}\n    if (N < 8) continue;\n`],
  ["    if (!over.length) continue;\n", `    ${T('over')}\n    if (!over.length) continue;\n`],
  ["    const val = (s) => { const [i, t] = pieceOf(s);", `    const val = (s) => { ${C('val')}; const [i, t] = pieceOf(s);`],
  ["    const build = (a, b) => {\n", `    ${T('zones+turns+pins')}\n    const build = (a, b) => { ${C('build')};\n`],
  ["    // windows that overlap inside one piece become one; never across a joint", `    ${T('windows')}\n    // windows that overlap inside one piece become one; never across a joint`],
  ["    // the pieces' built bank: the window's quintic where a window covers s, else the carried bank\n", `    ${T('merge')}\n`],
  ["  }\n  return out;\n}\nfunction quinticD2", `    ${T('out')}\n  }\n  return out;\n}\nfunction quinticD2`],
];
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.error(`anchor found ${n} times: ${a.slice(0, 70)}`); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync(f, s); console.log('bankPlan instrumented');
