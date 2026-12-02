// js_side.js (pane O, L282; scratch): chain-status.js headLap on the shared shapes fixture. Prints name, expected, got.
//   usage: node js_side.js <chain-status.js> <headlap_shapes.json>
'use strict';
const cs = require(process.argv[2]), S = require(process.argv[3]).shapes;
let agree = 0;
for (const s of S) { const h = cs.headLap(s.rows, s.now), got = h ? h.lap : null; if (got === s.head) agree++; console.log(JSON.stringify({ shape: s.name, expected: s.head, js: got })); }
console.log(JSON.stringify({ shapes: S.length, jsAgreesWithFixture: agree }));
