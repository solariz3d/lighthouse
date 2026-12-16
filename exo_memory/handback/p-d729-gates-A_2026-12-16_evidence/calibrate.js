// A's D729 calibration: decideSplit over every real packet in the room, judged as a new packet (prior null) and as an edit of itself.
'use strict';
const fs = require('fs');
const path = require('path');
const G = require(path.resolve(process.argv[2]));
const loop = process.argv[3];
const files = fs.readdirSync(loop).filter((n) => /^packet_.*\.md$/i.test(n)).sort();
let withLine = 0, asNewDeny = 0, asEditDeny = 0;
const denyWithLine = [];
for (const n of files) {
  const t = fs.readFileSync(path.join(loop, n), 'utf8');
  const asNew = G.decideSplit(t, { name: n, prior: null });
  const asEdit = G.decideSplit(t, { name: n, prior: t });
  const has = /^\s*(?:[-*]\s*)?(?:\*\*)?SPLIT/im.test(t);
  if (has) withLine++;
  if (asNew.decision === 'deny') asNewDeny++;
  if (asEdit.decision === 'deny') asEditDeny++;
  if (has && asNew.decision === 'deny') denyWithLine.push(`${n}: ${asNew.reason.split('\n').slice(0, 2).join(' | ')}`);
}
console.log(`packets ${files.length}; with a line starting SPLIT ${withLine}; denied as new ${asNewDeny}; denied as an edit of itself ${asEditDeny}`);
for (const l of denyWithLine) console.log('  has a SPLIT-ish line yet denied: ' + l);
for (const n of files.filter((n) => /2026-12-1[56]/.test(n))) {
  const t = fs.readFileSync(path.join(loop, n), 'utf8');
  console.log(`  ${n}: as new ${G.decideSplit(t, { name: n, prior: null }).decision}`);
}
