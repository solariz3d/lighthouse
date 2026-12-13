// e-l361-load: the cold and warm table from the trace JSONs. Usage: node loadtable.cjs [round ...]   (default: every round on disk)
const fs = require('fs'), path = require('path'), rounds = process.argv.slice(2).length ? process.argv.slice(2) : [...new Set(fs.readdirSync(__dirname).map((f) => (f.match(/^t\d\d-r(\d+)-l\d\.json$/) || [])[1]).filter(Boolean))].sort();
const row = (f) => { const p = path.join(__dirname, f + '.json'); if (!fs.existsSync(p)) return f.padEnd(11) + ' missing'; const s = require(p).summary, o = s.open2, r = s.reflect;
  return f.padEnd(11) + ` | OPEN intro off ${String(o.introOffS).padStart(5)} s  max ${String(o.max).padStart(6)}  >25 ${String(o.over25).padStart(2)}  long ${String(o.longMsTotal).padStart(6)}  sync ${o.pipeSyncTotal}  tex ${o.texMBTotal} MB` +
    ` | REFLECT intro off ${String(r.introOffS).padStart(5)} s  max ${String(r.max).padStart(6)}  >25 ${String(r.over25).padStart(2)}  long ${String(r.longMsTotal).padStart(6)}  sync ${r.pipeSyncTotal}  env ${r.envTotal}`; };
for (const R of rounds) { console.log('round ' + R + ' (profile warmed by t29 f83f0a9, copied per tree):'); console.log('  ' + row('seed' + R));
  for (const l of [1, 2]) for (const t of ['t30', 't33']) console.log('  ' + row(`${t}-r${R}-l${l}`)); }
