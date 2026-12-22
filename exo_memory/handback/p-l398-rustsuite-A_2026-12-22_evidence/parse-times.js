// parse-times.js <run.txt> <out.tsv>
// Reads a `cargo test -- -Z unstable-options --report-time` log and writes one row per test,
// slowest first: seconds, status, binary, test. Prints a summary to stdout.
const fs = require('fs');
const [, , inPath, outPath] = process.argv;
if (!inPath || !outPath) { console.error('usage: parse-times.js <run.txt> <out.tsv>'); process.exit(2); }
const lines = fs.readFileSync(inPath, 'utf8').split(/\r?\n/);
let bin = '?';
const rows = [];
const results = [];
for (const line of lines) {
  let m = line.match(/^\s*Running (?:unittests )?(\S+)/);
  if (m) { bin = m[1].replace(/\\/g, '/'); continue; }
  m = line.match(/^test (\S+) \.\.\. (ok|FAILED|ignored)(?:, [^<]*)?(?: <([\d.]+)s>)?/);
  if (m) { rows.push({ bin, test: m[1], status: m[2], secs: m[3] === undefined ? null : parseFloat(m[3]) }); continue; }
  m = line.match(/^test result: (\w+)\. (\d+) passed; (\d+) failed; (\d+) ignored; .* finished in ([\d.]+)s/);
  if (m) results.push({ bin, status: m[1], passed: +m[2], failed: +m[3], ignored: +m[4], secs: parseFloat(m[5]) });
}
const timed = rows.filter(r => r.secs !== null).sort((a, b) => b.secs - a.secs);
const out = ['seconds\tstatus\tbinary\ttest'].concat(timed.map(r => `${r.secs.toFixed(3)}\t${r.status}\t${r.bin}\t${r.test}`));
fs.writeFileSync(outPath, out.join('\n') + '\n');
console.log('binaries:');
for (const r of results) console.log(`  ${r.bin}: ${r.status} ${r.passed} passed, ${r.failed} failed, ${r.ignored} ignored, ${r.secs}s`);
const tot = results.reduce((a, r) => ({ p: a.p + r.passed, f: a.f + r.failed, i: a.i + r.ignored, s: a.s + r.secs }), { p: 0, f: 0, i: 0, s: 0 });
console.log(`  ALL: ${tot.p} passed, ${tot.f} failed, ${tot.i} ignored, sum of binaries ${tot.s.toFixed(2)}s`);
const sum = timed.reduce((a, r) => a + r.secs, 0);
console.log(`timed tests: ${timed.length}; sum of per-test seconds: ${sum.toFixed(1)}`);
for (const n of [10, 25, 50, 100, 200, 400]) {
  const s = timed.slice(0, n).reduce((a, r) => a + r.secs, 0);
  console.log(`  slowest ${n}: ${s.toFixed(1)}s (${(100 * s / sum).toFixed(1)}% of the sum)`);
}
for (const t of [30, 10, 5, 2, 1, 0.5, 0.1, 0.01]) {
  const c = timed.filter(r => r.secs >= t);
  console.log(`  tests >= ${t}s: ${c.length}, together ${c.reduce((a, r) => a + r.secs, 0).toFixed(1)}s`);
}
const failed = rows.filter(r => r.status === 'FAILED');
if (failed.length) { console.log('FAILED:'); for (const r of failed) console.log(`  ${r.bin} ${r.test}`); }
