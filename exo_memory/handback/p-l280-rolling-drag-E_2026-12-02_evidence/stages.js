// stages.js <instr dir> <calls.json>: the drag's distinct probes replayed cold on the instrumented copy; ms by stage, per probe (the first probe, which lays the probe base, apart)
const path = require('path'), fs = require('fs');
const [dir, file] = process.argv.slice(2);
const EXT = require(path.resolve(dir, 'src/core/extend.js'));
const seen = new Set(), calls = JSON.parse(fs.readFileSync(file, 'utf8')).filter((c) => { const k = JSON.stringify([c.ch, c.a, c.b, c.base, c.span]); if (seen.has(k)) return false; seen.add(k); return true; });
EXT.spanHolds('phi', 0, 0.001, { step: 0.5, length: 300 }, 200);
global.__PT = {}; global.__PN = 0;
EXT.spanHolds(calls[0].ch, calls[0].a, calls[0].b, calls[0].base, calls[0].span);
console.log('first probe:', JSON.stringify(Object.fromEntries(Object.entries(global.__PT).map(([k, v]) => [k, +v.toFixed(2)]))));
global.__PT = {}; global.__PN = 0;
const t0 = process.hrtime.bigint();
for (const c of calls.slice(1)) EXT.spanHolds(c.ch, c.a, c.b, c.base, c.span);
const tot = Number(process.hrtime.bigint() - t0) / 1e6, n = global.__PN;
console.log(`the other ${calls.length - 1} calls: ${n} probes, ${(tot / n).toFixed(3)} ms a probe all told; by stage, ms a probe:`);
for (const [k, v] of Object.entries(global.__PT)) console.log(`  ${k.padEnd(22)} ${(v / n).toFixed(3)}  (${((100 * v) / tot).toFixed(0)}%)`);
