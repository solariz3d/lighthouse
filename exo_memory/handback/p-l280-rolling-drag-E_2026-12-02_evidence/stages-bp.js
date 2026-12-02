// stages-bp.js <instr dir> <calls.json>: the drag's probes (but the first) replayed cold; the instrumented bankPlan's stages, ms a call, and its counts a call
const path = require('path'), fs = require('fs');
const [dir, file] = process.argv.slice(2);
const EXT = require(path.resolve(dir, 'src/core/extend.js'));
const seen = new Set(), calls = JSON.parse(fs.readFileSync(file, 'utf8')).filter((c) => { const k = JSON.stringify([c.ch, c.a, c.b, c.base, c.span]); if (seen.has(k)) return false; seen.add(k); return true; });
EXT.spanHolds('phi', 0, 0.001, { step: 0.5, length: 300 }, 200);
EXT.spanHolds(calls[0].ch, calls[0].a, calls[0].b, calls[0].base, calls[0].span);
global.__BT = {}; global.__BC = {};
for (const c of calls.slice(1)) EXT.spanHolds(c.ch, c.a, c.b, c.base, c.span);
const n = global.__BC.calls;
console.log(`probes' bankPlan: ${n} calls; a call: ${Object.entries(global.__BC).filter(([k]) => k !== 'calls').map(([k, v]) => `${k} ${(v / n).toFixed(1)}`).join(', ')}`);
for (const [k, v] of Object.entries(global.__BT)) console.log(`  ${k.padEnd(18)} ${(v / n).toFixed(3)} ms`);
