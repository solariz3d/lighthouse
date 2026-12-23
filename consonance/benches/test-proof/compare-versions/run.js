'use strict';
/* compare-versions: run the same tests on one or more versions of a project and say which tests differ. See bench.json. */
const fs = require('fs');
const path = require('path');
const T = require('../../lib/tree.js');

/** Add to a version what the caller asked for: files as they are at another commit, a folder laid over it, text at the end of a file. */
function dress(tree, top, inputs) {
  if (inputs.take) {
    const [ref, files] = [inputs.take.slice(0, inputs.take.indexOf(':')), T.list(inputs.take.slice(inputs.take.indexOf(':') + 1))];
    if (!ref || !files.length) throw T.refuse('take is <commit>:<file>,<file>, got ' + JSON.stringify(inputs.take));
    T.git(tree, ['checkout', '-q', T.commitOf(top, ref), '--', ...files]);
  }
  if (inputs.overlay) {
    if (!fs.existsSync(inputs.overlay) || !fs.statSync(inputs.overlay).isDirectory()) throw T.refuse('overlay must be a folder; there is no folder ' + inputs.overlay);
    fs.cpSync(inputs.overlay, tree, { recursive: true });
  }
  for (const pair of T.list(inputs.append)) {
    const at = pair.indexOf('='), file = pair.slice(0, at), from = pair.slice(at + 1);
    if (at < 1 || !from) throw T.refuse('append is <file in the project>=<file holding the text>, got ' + JSON.stringify(pair));
    if (!fs.existsSync(from)) throw T.refuse('append: there is no ' + from);
    const p = T.insideTree(tree, file);
    if (!fs.existsSync(p)) return 'there is no ' + file + ' to add to';
    fs.appendFileSync(p, '\n' + fs.readFileSync(from, 'utf8'));
  }
  return null;
}

async function run({ inputs, station, out, log }) {
  const versions = T.list(inputs.versions), want = T.list(inputs.expect);
  if (!versions.length) throw T.refuse('name at least one version');
  if (want.length && want.length !== versions.length) throw T.refuse('expect needs one word for each version: ' + versions.length + ' versions, ' + want.length + ' words');
  if (want.some((w) => w !== 'red' && w !== 'green')) throw T.refuse('expect takes red and green');
  const spec = T.testSpec(inputs);
  const { tree, top } = T.openTree(station, inputs.repo);
  for (const v of versions) for (const ref of v.split('+')) T.commitOf(top, ref.trim());   // a mistyped name is said before the first run
  if (inputs.append || inputs.overlay || inputs.take) log('each version also gets: ' + ['take', 'overlay', 'append'].filter((k) => inputs[k]).map((k) => k + ' ' + inputs[k]).join('; '));
  T.beHeavy([spec], 'bench compare-versions');
  const got = [];
  try {
    for (const [i, v] of versions.entries()) {
      const no = T.stand(tree, top, v) || dress(tree, top, inputs);
      const r = no ? { state: 'none', why: no, results: new Map(), ok: [], fails: [], seconds: 0 } : await T.runTests(spec, { tree, station, logDir: out, label: 'v' + (i + 1) });
      got.push(r);
      log((r.state === 'none' ? 'DID NOT RUN' : r.state).padEnd(12) + v + '   ' + (r.state === 'none' ? r.why : r.ok.length + ' passed, ' + r.fails.length + ' failed, ' + r.seconds + ' s'));
    }
  } finally { T.clean(tree); }
  const names = [...new Set(got.flatMap((r) => [...r.results.keys()]))].sort();
  const cell = (r, n) => r.results.get(n) || (r.state === 'none' ? 'did not run' : 'not there');
  fs.writeFileSync(path.join(out, 'tests.tsv'), ['test\t' + versions.join('\t'), ...names.map((n) => [n, ...got.map((r) => cell(r, n))].join('\t'))].join('\n') + '\n');
  const ran = got.filter((r) => r.state !== 'none');
  if (ran.length > 1) {
    const differ = names.filter((n) => new Set(ran.map((r) => cell(r, n))).size > 1);
    log(differ.length ? differ.length + ' of ' + names.length + ' tests differ:' : 'the same ' + names.length + ' results in every version that ran');
    for (const n of differ.slice(0, 40)) log('  ' + got.map((r) => cell(r, n)).join(' -> ') + '   ' + n);
    if (differ.length > 40) log('  and ' + (differ.length - 40) + ' more, in tests.tsv');
  } else for (const r of ran) for (const n of r.fails.slice(0, 40)) log('  fail   ' + n);
  const wrong = want.filter((w, i) => got[i].state !== w).length;
  if (want.length) log(wrong ? 'NOT AS EXPECTED: wanted ' + want.join(', ') + '; got ' + got.map((r) => (r.state === 'none' ? 'did not run' : r.state)).join(', ') : 'as expected: ' + want.join(', '));
  return wrong || got.some((r) => r.state === 'none') ? 1 : 0;
}
module.exports = { leftIn: T.leftIn, run };
