// instr.js <instr dir>: put stage timers into the copy's probePeak (global.__PT: ms by stage), each anchor replaced exactly once or exit 1
const fs = require('fs'), path = require('path');
const f = path.join(process.argv[2], 'src/core/extend.js');
let s = fs.readFileSync(f, 'utf8').split(String.fromCharCode(13)).join('');
const T = (k) => `{ const __t = Number(process.hrtime.bigint()) / 1e6; global.__PT = global.__PT || {}; global.__PT['${k}'] = (global.__PT['${k}'] || 0) + __t - global.__T0; global.__T0 = __t; }`;
const R = [
  ["    const pb = probeBase(base, shape, HOLD), F = L - L2,", `    global.__T0 = Number(process.hrtime.bigint()) / 1e6; global.__PN = (global.__PN || 0) + 1;\n    const pb = probeBase(base, shape, HOLD), F = L - L2,`],
  ["    const P0 = pb.piece, copy", `    ${T('probeBase+channelFn')}\n    const P0 = pb.piece, copy`],
  ["    let d = D.appendPiece(pb.hold, secondRamp(copy,", `    ${T('copy')}\n    const __sr = secondRamp(copy,`],
  ["{ g: (x) => (x > F ? f(x - F) : 0), from: F, step: b - a, turns } }));\n", `{ g: (x) => (x > F ? f(x - F) : 0), from: F, step: b - a, turns } });\n    ${T('secondRamp')}\n    let d = D.appendPiece(pb.hold, __sr);\n    ${T('appendPiece')}\n`],
  ["    d = extend(d, { length: AFTER });\n", `    d = extend(d, { length: AFTER });\n    ${T('extend AFTER')}\n`],
  ["    const plan = A.bankPlan(d), ends", `    const plan = A.bankPlan(d);\n    ${T('bankPlan')}\n    const ends`],
  ["    return remember(key, m / ROUTE_BAR);\n  } finally { probing = false; }", `    ${T('reader')}\n    return remember(key, m / ROUTE_BAR);\n  } finally { probing = false; }`],
];
for (const [a, b] of R) { const n = s.split(a).length - 1; if (n !== 1) { console.error(`anchor found ${n} times: ${a.slice(0, 60)}`); process.exit(1); } s = s.replace(a, () => b); }
fs.writeFileSync(f, s); console.log('instrumented');
