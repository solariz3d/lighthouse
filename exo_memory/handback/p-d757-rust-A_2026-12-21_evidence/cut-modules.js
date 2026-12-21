// cut-modules.js <sync_launch.rs> — remove stick_tests and the diverged half of diverged_tests, keeping the withheld-line tests
// as their own module. Each marker must match exactly once, or nothing is written.
'use strict';
const fs = require('fs');
const file = process.argv[2];
const raw = fs.readFileSync(file, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const lines = raw.split(/\r?\n/);
const one = (pred, what) => {
  const hits = lines.map((l, i) => (pred(l) ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) { console.error(`${what}: ${hits.length} matches, nothing written`); process.exit(1); }
  return hits[0];
};
const stickMod = one((l) => l === 'mod stick_tests {', 'mod stick_tests');
let from = stickMod - 1; // #[cfg(test)]
while (from > 0 && lines[from - 1].startsWith('///')) from--;
const withheld = one((l) => l.startsWith('    // ── (e) the withheld-seat line'), 'withheld marker');
const divMod = one((l) => l === 'mod diverged_tests {', 'mod diverged_tests');
if (!(from < divMod && divMod < withheld)) { console.error('markers out of order, nothing written'); process.exit(1); }
const removed = withheld - from;
lines.splice(from, removed, '#[cfg(test)]', 'mod withheld_tests {', '    use super::*;', '');
fs.writeFileSync(file, lines.join(eol));
console.log(`removed lines ${from + 1}-${withheld} (${removed}); first="${raw.split(/\r?\n/)[from]}"`);
