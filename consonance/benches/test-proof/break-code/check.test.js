'use strict';
// One short example for each variation the card lists, on a tiny real project. bench.js check runs this file.
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { project, FILES } = require('../../lib/fixture.js');
const P = project();
const use = (set) => P.run('break-code', set);
const ADD = ['add takes away', 'sum.js', 'a + b', 'a - b'], IDLE = ['a comment-like change', 'sum.js', '(a, b) => a + b', '(a, b) => b + a'];

test('node-tests: a fault is caught by name, and one nobody notices survives', async () => {
  const r = await use({ rows: P.file('f1.json', [ADD, IDLE]), node: 'sum.test.js' });
  assert.strictEqual(r.exit, 1);
  const rows = fs.readFileSync(path.join(r.out, 'faults.tsv'), 'utf8').split('\n');
  assert.match(rows[1], /^caught\tadd takes away\t[\d.]+\tsum\.test\.js > adds$/);
  assert.match(rows[2], /^SURVIVED\ta comment-like change/);
});
test('rust-tests: a fault is caught, and one that does not build is not', async () => {
  const lib = 'src-tauri/src/lib.rs';
  const r = await use({ rows: P.file('f2.json', [['half is a third', lib, 'n / 2', 'n / 3'], ['broken build', lib, 'n / 2', 'n / nothing']]), cargo: 'test --lib halves' });
  assert.match(r.said, /caught +half is a third/);
  assert.match(r.said, /DID NOT RUN +broken build +it did not build/);
  assert.strictEqual(r.exit, 1);
});
test('own-tests-per-row: each fault runs its own test file', async () => {
  const r = await use({ rows: P.file('f3.json', { rows: [{ name: 'one', file: 'sum.js', from: 'a + b', to: 'a - b', node: 'plain.test.js' }, { name: 'two', file: 'sum.js', from: 'a === b', to: 'true', node: ['sum.test.js'] }] }) });
  assert.strictEqual(r.exit, 0, r.said);
  assert.match(fs.readFileSync(path.join(r.out, 'faults.tsv'), 'utf8'), /one\t[\d.]+\tplain\.test\.js > one and one\n.*two\t[\d.]+\tsum\.test\.js > tells equal/);
});
test('plain-scripts: a script that prints FAIL is read by its own words', async () => {
  const r = await use({ rows: P.file('f4.json', [ADD]), node: 'plain.test.js' });
  assert.match(fs.readFileSync(path.join(r.out, 'faults.tsv'), 'utf8'), /^caught\t.*plain\.test\.js > one and one$/m);
});
test('many-places: a fault of two swaps, and the second of two equal texts', async () => {
  const rows = [{ name: 'both', file: 'sum.js', from: 'a + b', to: 'b + a', also: [{ from: 'a === b', to: 'false' }] }, { name: 'second', file: 'sum.js', from: '(a, b) =>', to: '(a) =>', nth: 2, expect: 'tells equal' }];
  const r = await use({ rows: P.file('f5.json', rows), node: 'sum.test.js' });
  assert.strictEqual(r.exit, 0, r.said);
  await assert.rejects(use({ rows: P.file('f5b.json', [{ ...rows[1], nth: undefined }]), node: 'sum.test.js' }), /there 2 times/);
});
test('one-row: only the named fault runs', async () => {
  const r = await use({ rows: P.file('f6.json', [IDLE, ADD]), node: 'sum.test.js', only: '2' });
  assert.strictEqual(r.exit, 0, r.said);
  assert.match(r.said, /1 faults: 1 caught/);
});
test('somebodys-branch: the fault goes into the branch, and no checkout of theirs changes', async () => {
  P.git('checkout', '-q', '-b', 'theirs'); P.commit({ 'sum.js': FILES['sum.js'].replace('a + b', 'b + a') }); P.git('checkout', '-q', 'main');
  const r = await use({ rows: P.file('f7.json', [['theirs', 'sum.js', 'b + a', 'b - a']]), node: 'sum.test.js', ref: 'theirs' });
  assert.strictEqual(r.exit, 0, r.said);
  assert.strictEqual(P.git('status', '--porcelain'), '');
});
test('uncommitted: the working text is what gets broken, and it is left alone', async () => {
  const mine = FILES['sum.js'] + 'exports.neg = (a) => -a;\n', t = "const { test } = require('node:test');\ntest('neg', () => require('node:assert').strictEqual(require('./sum.js').neg(1), -1));\n";
  fs.writeFileSync(path.join(P.repo, 'sum.js'), mine); fs.writeFileSync(path.join(P.repo, 'neg.test.js'), t);
  try {
    const r = await use({ rows: P.file('f8.json', [['neg', 'sum.js', '=> -a', '=> a']]), node: 'neg.test.js', working: 'yes' });
    assert.strictEqual(r.exit, 0, r.said);
    assert.strictEqual(fs.readFileSync(path.join(P.repo, 'sum.js'), 'utf8'), mine);
  } finally { P.git('checkout', '-q', '--', 'sum.js'); fs.unlinkSync(path.join(P.repo, 'neg.test.js')); }
});
test('pretend-home: the tests see an empty home folder', async () => {
  const r = await use({ rows: P.file('f9.json', [['home is the project', 'sum.js', "require('os').homedir()", '__dirname']]), node: 'home.test.js', home: 'empty' });
  assert.strictEqual(r.exit, 0, r.said);
});
test('named-test: caught by another test than the one written for it is said', async () => {
  const r = await use({ rows: P.file('f10.json', [{ name: 'x', file: 'sum.js', from: 'a + b', to: 'a - b', expect: 'tells equal' }]), node: 'sum.test.js' });
  assert.match(r.said, /WRONG TEST +x/);
  assert.strictEqual(r.exit, 1);
});

test('the example row on the card works as written', async () => {
  const row = JSON.parse(require('./bench.json').notes.find((n) => n.startsWith('Example row: ')).slice(13));
  const r = await use({ rows: P.file('f11.json', [row]), node: 'sum.test.js' });
  assert.match(r.said, /caught +two swaps +\(2 red\)/);
});
test('nothing runs when a row does not fit, and every such row is named', async () => {
  await assert.rejects(use({ rows: P.file('g1.json', [ADD, ['gone', 'sum.js', 'no such text', 'x'], ['no file', 'nope.js', 'a', 'b']]), node: 'sum.test.js' }), (e) => /gone[\s\S]*not there[\s\S]*no file[\s\S]*there is no nope\.js/.test(e.message) && !/add takes/.test(e.message));
});
test('tests that are red, or match nothing, on the unbroken code stop the run', async () => {
  await assert.rejects(use({ rows: P.file('g2.json', [ADD]), node: 'home.test.js' }), /not green on the unbroken code/);
  await assert.rejects(use({ rows: P.file('g3.json', [ADD]), cargo: 'test --lib nosuchtest' }), /filter matched no test/);
});
test('a row cannot reach a file outside the project', async () => {
  await assert.rejects(use({ rows: P.file('g4.json', [['out', '../../x.js', 'a', 'b']]), node: 'sum.test.js' }), /inside the project/);
});
test('a file with Windows line ends takes a fault written with plain ones, and keeps its line ends', () => {
  const { swap } = require('./run.js');
  assert.deepStrictEqual(swap('a\r\nb\r\nc', { from: 'a\nb', to: 'x\ny' }), { text: 'x\r\ny\r\nc' });
});
test('test names are still read when the bench is started from inside a test runner', async () => {
  const was = process.env.NODE_TEST_CONTEXT;
  process.env.NODE_TEST_CONTEXT = 'child-v8';
  try { assert.match((await use({ rows: P.file('g6.json', [ADD]), node: 'sum.test.js' })).said, /unbroken: green, 2 passed/); }
  finally { if (was === undefined) delete process.env.NODE_TEST_CONTEXT; else process.env.NODE_TEST_CONTEXT = was; }
});
test('after every run the station checkout is as committed', async () => {
  const r = await use({ rows: P.file('g5.json', [ADD]), node: 'sum.test.js' });
  assert.deepStrictEqual(require('./run.js').leftIn(r.station), []);
});
