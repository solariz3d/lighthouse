// Cut reply-slot.js lines 185..263 (CD_WORDS, splitTop, cdTarget, escRe, shellCalls, cdRelativeMatch) and bind them from the gate.
const fs = require('fs');
const f = process.argv[2];
const lines = fs.readFileSync(f, 'utf8').split('\n');
if (!lines[184].startsWith('const CD_WORDS = ') || lines[262] !== '}' || !lines[263].startsWith('/**')) throw new Error('anchors moved: ' + JSON.stringify([lines[184], lines[262], lines[263]]));
const bind = [
  "// One copy, the gate's (D745 put it there for rings; this file took it from there after): the split, the cd base and class 1 itself.",
  'const { CD_WORDS, splitTop, cdTarget, shellCalls, cdRelativeMatch } = G || {};',
];
const out = [...lines.slice(0, 184), ...bind, ...lines.slice(263)];
fs.writeFileSync(f, out.join('\n'));
console.log('removed', 263 - 184, 'lines, added', bind.length);
