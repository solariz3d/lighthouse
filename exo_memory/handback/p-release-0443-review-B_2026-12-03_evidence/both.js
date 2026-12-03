// both.js <base> <side1> <side2> <result> <path...>: per path, the lines each side added and removed against base (git diff -U0),
// and whether the result carries every added line of both (multiset) and removes exactly the union of their removals; prints extras.
'use strict';
const { execFileSync } = require('child_process'), G = 'C:/Users/zackn/Downloads/t180-track-builder';
const [base, s1, s2, res, ...paths] = process.argv.slice(2);
function ch(a, b, p) { const out = execFileSync('git', ['-C', G, 'diff', '-U0', '--no-color', a, b, '--', p], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const add = [], rem = []; for (const l of out.split('\n')) { if (l.startsWith('+++') || l.startsWith('---')) continue; const t = l.replace(/\r$/, '');
    if (t.startsWith('+')) add.push(t.slice(1)); else if (t.startsWith('-')) rem.push(t.slice(1)); } return { add, rem }; }
const ms = (a) => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); return m; };
const minus = (a, b) => { const m = ms(b), out = []; for (const x of a) { if (m.get(x)) m.set(x, m.get(x) - 1); else out.push(x); } return out; };
for (const p of paths) {
  const A = ch(base, s1, p), B = ch(base, s2, p), R = ch(base, res, p);
  const need = [...A.add, ...B.add], missing = minus(need, R.add), extra = minus(R.add, need);
  const remNeed = [...A.rem, ...B.rem], remMissing = minus(remNeed, R.rem), remExtra = minus(R.rem, remNeed);
  console.log(`== ${p}: side1 +${A.add.length}/-${A.rem.length}, side2 +${B.add.length}/-${B.rem.length}, result +${R.add.length}/-${R.rem.length}`);
  console.log(`   added lines of either side missing in result: ${missing.length}`); missing.forEach((x) => console.log('     MISSING ' + x));
  console.log(`   result lines added by neither side: ${extra.length}`); extra.forEach((x) => console.log('     EXTRA   ' + x));
  console.log(`   removals: missing ${remMissing.length}, extra ${remExtra.length}`); [...remMissing.map((x) => 'REM-MISSING ' + x), ...remExtra.map((x) => 'REM-EXTRA ' + x)].forEach((x) => console.log('     ' + x));
}
