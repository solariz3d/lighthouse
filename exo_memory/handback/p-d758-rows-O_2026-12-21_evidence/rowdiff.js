// rowdiff.js <before.json> <after.json>: compares baseline rows by key.
// Prints added, removed (by file), and kept rows whose fields differ in any way.
const fs = require('fs');
const rd = (p) => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const [a, b] = [rd(process.argv[2]), rd(process.argv[3])];
const A = new Map(a.sites.map((r) => [r.key, r])), B = new Map(b.sites.map((r) => [r.key, r]));
if (A.size !== a.sites.length || B.size !== b.sites.length) throw new Error('duplicate keys');
const added = [...B.keys()].filter((k) => !A.has(k));
const removed = [...A.keys()].filter((k) => !B.has(k));
const changed = [...B.keys()].filter((k) => A.has(k) && JSON.stringify(A.get(k)) !== JSON.stringify(B.get(k)));
const byFile = {};
for (const k of removed) byFile[A.get(k).file] = (byFile[A.get(k).file] || 0) + 1;
const otherTop = Object.keys({ ...a, ...b }).filter((k) => k !== 'sites' && k !== 'counts' && JSON.stringify(a[k]) !== JSON.stringify(b[k]));
console.log(`rows before ${a.sites.length}, after ${b.sites.length}`);
console.log(`added ${added.length}, removed ${removed.length}, changed fields on kept rows ${changed.length}, other top-level fields changed ${otherTop.length}`);
console.log('removed by file:', JSON.stringify(byFile));
const keptOrder = b.sites.map((r) => r.key).join('\n') === a.sites.filter((r) => B.has(r.key)).map((r) => r.key).join('\n');
console.log('kept rows in the same order:', keptOrder);
for (const k of added) console.log('ADDED', JSON.stringify(B.get(k)));
for (const k of changed) console.log('CHANGED', JSON.stringify(A.get(k)), '->', JSON.stringify(B.get(k)));
console.log('counts before', JSON.stringify(a.counts)); console.log('counts after ', JSON.stringify(b.counts));
