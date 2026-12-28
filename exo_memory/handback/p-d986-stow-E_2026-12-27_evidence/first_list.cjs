// The first list of the new rules, read only: node first_list.cjs <out.json> [night]. It moves nothing and writes nothing but its own file.
// Without `night`: what the half-hour run takes while C: is low, which comes first; its limit on time is lifted here, so that nothing is left unasked.
const fs = require('fs'), path = require('path'), J = require('../../../consonance/tools/janitor.js'), scratchDir = require('../../../consonance/tools/scratch.js').scratchRoot();
const all = { deadLocks: J.deadLocks, scratchDir, waysBack: 'Z:\\consonance\\ways-back' }, o = process.argv[3] === 'night' ? all : { ...J.outputsOnly(all, true), askUntil: null }, t = Date.now(), p = J.plan(o), l = J.listOf(p, o);
fs.writeFileSync(path.resolve(process.argv[2]), JSON.stringify(l, null, 1) + '\n');
console.log(JSON.stringify({ locked: l.locked, free_gb: l.free_gb, ...l.sums, notes: l.notes, minutes: +((Date.now() - t) / 6e4).toFixed(1) }));
