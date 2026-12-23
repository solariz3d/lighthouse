'use strict';
// One short example for each variation the card lists, on a tiny real project. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project, FILES } = require('../../lib/fixture.js');
const P = project();
const use = (set) => P.run('compare-versions', set);
const NEW_TEST = FILES['sum.test.js'] + "test('takes away', () => assert.strictEqual(s.minus(3, 1), 2));\n";
const base = P.git('rev-parse', 'HEAD');
const broken = P.commit({ 'sum.js': FILES['sum.js'].replace('a + b', 'a - b') });
const fixed = P.commit({ 'sum.js': FILES['sum.js'] + 'exports.minus = (a, b) => a - b;\n', 'sum.test.js': NEW_TEST });
const side = (name, files) => { P.git('checkout', '-q', '-b', name, base); P.commit(files); P.git('checkout', '-q', 'main'); };
side('one', { 'one.js': 'module.exports = 1;\n' });
side('two', { 'both.test.js': "const { test } = require('node:test');\ntest('one is there', () => require('./one.js'));\n" });
side('clash', { 'one.js': 'module.exports = 2;\n' });

test('branch-against-base: the test that differs is named, with both results', async () => {
  const r = await use({ versions: base + ',' + broken, node: 'sum.test.js' });
  assert.match(r.said, /1 of 2 tests differ:\n {2}ok -> fail {3}sum\.test\.js > adds/);
  assert.match(fs.readFileSync(path.join(r.out, 'tests.tsv'), 'utf8'), /tells equal from not\tok\tok/);
  assert.strictEqual(r.exit, 0);
});
test('tests-without-the-fix: the new test is red on the old code and green on the new', async () => {
  const r = await use({ versions: base + ',' + fixed, take: fixed + ':sum.test.js', node: 'sum.test.js', expect: 'red,green' });
  assert.match(r.said, /fail -> ok {3}sum\.test\.js > takes away/);
  assert.match(r.said, /as expected: red, green/);
  assert.strictEqual(r.exit, 0);
});
test('three-or-more: one row of results for each version', async () => {
  const r = await use({ versions: [base, broken, fixed].join(','), node: 'sum.test.js' });
  assert.match(r.said, /ok -> fail -> ok {3}sum\.test\.js > adds/);
  assert.match(r.said, /not there -> not there -> ok {3}sum\.test\.js > takes away/);
});
test('one-branch: a single version is run and its red tests are named', async () => {
  const r = await use({ versions: broken, node: 'sum.test.js', expect: 'red' });
  assert.match(r.said, /fail {3}sum\.test\.js > adds/);
  assert.strictEqual(r.exit, 0);
});
test('probe-rows: rows of mine run inside their test file, and are gone after', async () => {
  const mine = P.file('mine.js', "test('mine', () => assert.strictEqual(s.sum(1, 1), 3));\n");
  const r = await use({ versions: base, append: 'sum.test.js=' + mine, node: 'sum.test.js' });
  assert.match(r.said, /fail {3}sum\.test\.js > mine/);
  assert.deepStrictEqual(require('./run.js').leftIn(r.station), []);
});
test('trial-merge: branches are joined, and a conflict is named and not called red', async () => {
  const r = await use({ versions: 'two,one+two,one+clash', node: 'both.test.js' });
  assert.match(r.said, /red +two /);
  assert.match(r.said, /green +one\+two /);
  assert.match(r.said, /DID NOT RUN +one\+clash +merging clash conflicts in one\.js/);
  assert.strictEqual(r.exit, 1);
});
test('rust-tests: cargo results are compared by test name', async () => {
  const third = P.commit({ 'src-tauri/src/lib.rs': FILES['src-tauri/src/lib.rs'].replace('n / 2', 'n / 3') });
  const r = await use({ versions: base + ',' + third, cargo: 'test --no-fail-fast' });
  assert.match(r.said, /1 of 2 tests differ:\n {2}ok -> fail {3}tests::halves/);
});
test('pretend-home: the tests see an empty home folder, or a copy of one', async () => {
  assert.strictEqual((await use({ versions: base, node: 'home.test.js', home: 'empty', expect: 'green' })).exit, 0);
  P.file('ahome/x.txt', 'x');
  assert.strictEqual((await use({ versions: base, node: 'home.test.js', home: path.join(P.base, 'ahome'), expect: 'red' })).exit, 0);
});
test('laid-over: files from a folder replace the ones in each version', async () => {
  P.file('lay/sum.js', FILES['sum.js'].replace('a + b', 'a - b'));
  const r = await use({ versions: base, overlay: path.join(P.base, 'lay'), node: 'sum.test.js', expect: 'red' });
  assert.strictEqual(r.exit, 0, r.said);
});

test('a version that cannot build is not red, so an expected red is not met', async () => {
  const bad = P.commit({ 'src-tauri/src/lib.rs': 'fn broken( {\n' });
  const r = await use({ versions: bad, cargo: 'test --lib', expect: 'red' });
  assert.match(r.said, /NOT AS EXPECTED: wanted red; got did not run/);
  assert.strictEqual(r.exit, 1);
});
test('a mistyped version stops everything before the first run', async () => {
  const logs = () => fs.readdirSync(P.base).filter((n) => n.startsWith('out-')).flatMap((n) => fs.readdirSync(path.join(P.base, n))).length, before = logs();
  await assert.rejects(use({ versions: base + ',nosuch', node: 'sum.test.js' }), /no commit called "nosuch"/);
  assert.strictEqual(logs(), before, 'no version was run');
});
