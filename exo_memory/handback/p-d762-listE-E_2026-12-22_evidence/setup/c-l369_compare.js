// L369 coremanifest: top-level `not ok` row names per generator file at head+fix, against base (P's base-fails.tsv, E's run).
// Usage: node compare.js <dir with out-*.tap> <base-fails.tsv>
const fs = require('fs'), path = require('path');
const [dir, baseTsv] = process.argv.slice(2);
if (!dir || !baseTsv) throw new Error('usage: compare.js <dir> <base-fails.tsv>');
const FILES = ['gen-consumer.test.js', 'gen-consumer.build.test.js', 'gen-consumer.fixture-scope.test.js', 'consumer-fork-wiring.test.js', 'identity-diff.test.js'];
const base = {};
for (const line of fs.readFileSync(baseTsv, 'utf8').split(/\r?\n/)) {
  const [file, , ...name] = line.split('\t');
  if (!file) continue;
  const f = path.posix.basename(file.replace(/\/+/g, '/'));
  (base[f] = base[f] || new Set()).add(name.join('\t').trim());
}
let headOnly = 0, baseOnly = 0;
for (const f of FILES) {
  const tap = path.join(dir, 'out-' + f + '.tap');
  if (!fs.existsSync(tap)) throw new Error('missing ' + tap);
  const body = fs.readFileSync(tap, 'utf8');
  const head = new Set();
  for (const m of body.matchAll(/^not ok \d+ - (.*?)(?:\s+#.*)?$/gm)) head.add(m[1].trim());
  const pass = (body.match(/^# pass (\d+)/m) || [])[1], fail = (body.match(/^# fail (\d+)/m) || [])[1];
  const b = base[f] || new Set();
  const ho = [...head].filter((n) => !b.has(n)), bo = [...b].filter((n) => !head.has(n));
  headOnly += ho.length; baseOnly += bo.length;
  console.log(`${f}: head pass ${pass} fail ${fail}; not-ok rows head ${head.size} base ${b.size}; head-only ${ho.length}; base-only ${bo.length}`);
  for (const n of ho) console.log('  HEAD-ONLY: ' + n);
  for (const n of bo) console.log('  BASE-ONLY: ' + n);
}
console.log(`TOTAL head-only ${headOnly} base-only ${baseOnly}`);
