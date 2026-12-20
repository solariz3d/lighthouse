// Add the gate's D745 class 1 lines to sources-gate.mutants.js: the call in itemMatchesStrict, and the class 1 rows of reply-slot.mutants.js (61-70 after the
// re-point), copied line for line with 'sources-gate.js' -> HOOK and the name prefixed, so the anchors are byte-identical to rows already proven to apply.
const fs = require('fs');
const [rsFile, sgFile] = process.argv.slice(2);
const rs = fs.readFileSync(rsFile, 'utf8').split('\n');
const picked = rs.filter((l) => /^\s*\["L316 class 1: /.test(l) && !l.includes('"L316 class 1: the cd-relative match is gone"'));
if (picked.length !== 10) throw new Error('expected 10 class 1 rows, found ' + picked.length);
const rows = [
  "  // ---- D745: L316's class 1 for rings (a full path read by its name relative to a cd in the same command); the gate's one copy, which reply-slot.js takes ----",
  "  ['D745 class 1: the gate never tries the cd-relative match', HOOK, \"      if (cdRelativeMatch(item, [c])) return 'cd-relative';\\n\", ''],",
  ...picked.map((l) => {
    if (!l.includes(", 'sources-gate.js', ")) throw new Error('row not re-pointed: ' + l.slice(0, 80));
    return l.replace('["L316 class 1: ', '["D745 class 1 (rings): ').replace(", 'sources-gate.js', ", ', HOOK, ');
  }),
];
const sg = fs.readFileSync(sgFile, 'utf8');
const anchor = '  // ---- registration ----\n';
if (sg.split(anchor).length !== 2) throw new Error('registration head not found once');
fs.writeFileSync(sgFile, sg.replace(anchor, () => rows.join('\n') + '\n' + anchor));
console.log('added', rows.length - 1, 'rows');
