// usage: F=<from> T=<to> N=<1-based occurrence> node mutate-nth.cjs <file>
// Replaces exactly the Nth occurrence of F (whole-text, multi-line safe) with T. Prints "count=<k>" and exits 3 when
// the anchor occurs fewer than N times, so the caller never runs a mutant that did not apply.
const fs = require('fs');
const file = process.argv[2];
const F = process.env.F, T = process.env.T, N = Number(process.env.N || '1');
const s = fs.readFileSync(file, 'utf8');
let at = -1, k = 0, from = 0;
for (;;) {
  const i = s.indexOf(F, from);
  if (i < 0) break;
  k += 1;
  if (k === N) at = i;
  from = i + F.length;
}
console.log(`count=${k}`);
if (at < 0) process.exit(3);
fs.writeFileSync(file, s.slice(0, at) + T + s.slice(at + F.length));
