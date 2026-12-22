// app-src.test.js - run with: node --test consonance/tools/app-src.test.js
//
// Every JS reader of the app's Rust source asks app-src.js for it, so a file missing from its list is code no reader sees:
// a check for something ABSENT would then pass by not looking. These rows hold the list to what main.rs compiles in.
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const A = require('./app-src.js');

/** Run `fn` with the module's list replaced by `list`; the real list goes back whatever happens. */
function withFiles(list, fn) {
  const real = [...A.APP_FILES];
  A.APP_FILES.splice(0, A.APP_FILES.length, ...list);
  try { return fn(); } finally { A.APP_FILES.splice(0, A.APP_FILES.length, ...real); }
}
/** A scratch source folder holding `files` ({ name: text }). */
function srcDir(files) {
  const dir = require('./scratch.js').mkdtemp('app-src-');
  for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), text);
  return dir;
}

/** Throws unless `list` is what `mainText` compiles in: its include! lines, and its own APP_FILES when it has one. */
function assertSameList(mainText, list) {
  const included = [...mainText.matchAll(/^include!\("([^"]+\.rs)"\);/gm)].map((m) => m[1]);
  assert.deepStrictEqual(included.filter((f, i) => included.indexOf(f) !== i), [], 'main.rs includes a file twice');
  assert.deepStrictEqual(list.filter((f) => f !== 'main.rs').sort(), [...included].sort(),
    'the files app-src.js lists beside main.rs are not the files main.rs includes');
  const rust = /^[ \t]*(?:pub(?:\([a-z]+\))? )?const APP_FILES: &\[&str\] = &\[([^\]]*)\];/m.exec(mainText);
  if (rust) {
    assert.deepStrictEqual([...rust[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]), list, 'the Rust APP_FILES and the JS one differ, in content or in order');
  } else {
    // No Rust list: the include! lines above were the check. One written in a form this test cannot read is not "no list".
    assert.doesNotMatch(mainText, /\b(?:const|static) APP_FILES\b/, 'main.rs has an APP_FILES this test cannot read');
  }
}

test('the text is every file\'s text: the code in the order of the list, then the tests', () => {
  const real = A.APP_FILES.map((f) => fs.readFileSync(path.join(A.SRC_DIR, f), 'utf8')).map((s) => (s.endsWith('\n') ? s : s + '\n'));
  const joined = A.readAppSrc();
  // every line of every file is in it, once, and nothing else: only the tests lines are gone
  const lines = (t) => t.split('\n').filter((l) => l.replace(/\r$/, '') !== A.TESTS_BELOW).sort();
  assert.deepStrictEqual(lines(joined), lines(real.join('')), 'readAppSrc() is not the listed files\' lines');
  assert.match(joined, /^fn main\(\)/m, 'the app\'s own source has no fn main: this is not the app');
  const dir = srcDir({ 'zeta.rs': 'fn z() {}', 'alpha.rs': 'fn a() {}\n', 'main.rs': 'fn main() {}\n', 'other.rs': 'fn unlisted() {}\n' });
  withFiles(['zeta.rs', 'alpha.rs', 'main.rs'], () => {
    assert.strictEqual(A.readAppSrc(dir), 'fn z() {}\nfn a() {}\nfn main() {}\n', 'with no tests line a file is all code, in list order');
    assert.deepStrictEqual(A.appFiles(dir), ['zeta.rs', 'alpha.rs', 'main.rs'].map((f) => path.join(dir, f)));
  });
});

test('code first, tests last: a file\'s tests are joined after every file\'s code, main.rs whole', () => {
  const T = A.TESTS_BELOW;
  const dir = srcDir({
    'one.rs': 'fn one() {}\n' + T + '\nmod one_tests { "fn two(" }\n',
    'two.rs': 'fn two() {}\n' + T + '\nmod two_tests { "fn main(" }\n',
    'plain.rs': 'fn plain() {}\n',
    'main.rs': 'fn main() {}\nmod main_tests {}\n',
  });
  withFiles(['one.rs', 'two.rs', 'plain.rs', 'main.rs'], () => {
    const s = A.readAppSrc(dir);
    assert.strictEqual(s, 'fn one() {}\nfn two() {}\nfn plain() {}\nfn main() {}\nmod main_tests {}\nmod one_tests { "fn two(" }\nmod two_tests { "fn main(" }\n');
    // the point of it: the first match of a signature is its definition, not the test of another file that quotes it
    assert.ok(s.indexOf('fn two(') < s.indexOf('one_tests') && s.indexOf('fn main(') < s.indexOf('two_tests'));
  });
  // CRLF on disk: the cut is the same, and the line endings stay as they are
  const crlf = srcDir({ 'one.rs': 'fn one() {}\r\n' + T + '\r\nmod one_tests {}\r\n', 'main.rs': 'fn main() {}\r\n' });
  withFiles(['one.rs', 'main.rs'], () => assert.strictEqual(A.readAppSrc(crlf), 'fn one() {}\r\nfn main() {}\r\nmod one_tests {}\r\n'));
  // a tests line in main.rs cuts nothing: main.rs is taken whole
  const inMain = srcDir({ 'main.rs': 'fn main() {}\n' + T + '\nmod t {}\n' });
  withFiles(['main.rs'], () => assert.strictEqual(A.readAppSrc(inMain), 'fn main() {}\n' + T + '\nmod t {}\n'));
});

test('the tests line is the same one in main.rs, in the arch test and here', () => {
  const quoted = JSON.stringify(A.TESTS_BELOW);
  const main = fs.readFileSync(path.join(A.SRC_DIR, 'main.rs'), 'utf8');
  const arch = fs.readFileSync(path.join(A.SRC_DIR, '..', 'tests', 'arch_test.rs'), 'utf8');
  assert.ok(main.includes('const TESTS_BELOW: &str = ' + quoted + ';'), 'main.rs cuts on another line');
  assert.ok(arch.includes('const TESTS_BELOW: &str = ' + quoted + ';'), 'arch_test.rs cuts on another line');
  // and every split-out file that has test modules has the line, once, as a whole line
  for (const f of A.APP_FILES.filter((f) => f !== 'main.rs')) {
    const text = fs.readFileSync(path.join(A.SRC_DIR, f), 'utf8');
    const n = text.split(/\r?\n/).filter((l) => l === A.TESTS_BELOW).length;
    const hasTests = /^#\[cfg\(test\)\]\r?\nmod \w+ \{/m.test(text);
    assert.strictEqual(n, hasTests ? 1 : 0, f + ': ' + n + ' tests line(s) for a file that ' + (hasTests ? 'has' : 'has no') + ' test modules');
    if (n) assert.ok(!/^#\[cfg\(test\)\]\r?\nmod \w+ \{/m.test(text.slice(0, text.indexOf(A.TESTS_BELOW))), f + ': a test module is above the tests line');
  }
});

test('main.rs is the last file, and no file is listed twice', () => {
  assert.strictEqual(A.APP_FILES[A.APP_FILES.length - 1], 'main.rs');
  assert.strictEqual(new Set(A.APP_FILES).size, A.APP_FILES.length);
});

test('fileOf names the one file that holds a needle, and throws when none or two do', () => {
  const dir = srcDir({ 'one.rs': 'fn only_one() {}\nfn both() {}\n', 'main.rs': 'fn main() {}\nfn both() {}\n' });
  withFiles(['one.rs', 'main.rs'], () => {
    const hit = A.fileOf('fn only_one(', dir);
    assert.deepStrictEqual([hit.name, hit.path, hit.text], ['one.rs', path.join(dir, 'one.rs'), 'fn only_one() {}\nfn both() {}\n']);
    assert.throws(() => A.fileOf('fn nowhere(', dir), /no app source file holds "fn nowhere\("/);
    assert.throws(() => A.fileOf('fn both(', dir), /one\.rs, main\.rs all hold "fn both\("/);
  });
});

test('a listed file that is missing on disk throws, and is never skipped', () => {
  const dir = srcDir({ 'main.rs': 'fn main() {}\n' });
  withFiles(['gone.rs', 'main.rs'], () => {
    assert.throws(() => A.readAppSrc(dir), /ENOENT.*gone\.rs/);
    assert.throws(() => A.fileOf('fn main(', dir), /ENOENT.*gone\.rs/);
  });
});

test('the list is what main.rs compiles in', () => {
  assertSameList(fs.readFileSync(path.join(A.SRC_DIR, 'main.rs'), 'utf8'), A.APP_FILES);
});

test('and that check can fail: a file missing from either side, another order, or a list it cannot read', () => {
  const inc = 'include!("base.rs");\ninclude!("warm.rs");\n';
  const rust = 'const APP_FILES: &[&str] = &["base.rs", "warm.rs", "main.rs"];\n';
  assertSameList(inc, ['base.rs', 'warm.rs', 'main.rs']);
  assertSameList(inc + rust, ['base.rs', 'warm.rs', 'main.rs']);
  assert.throws(() => assertSameList(inc, ['base.rs', 'main.rs']), /not the files main\.rs includes/);
  assert.throws(() => assertSameList('fn main() {}\n', ['base.rs', 'main.rs']), /not the files main\.rs includes/);
  assert.throws(() => assertSameList(inc + rust, ['warm.rs', 'base.rs', 'main.rs']), /in content or in order/);
  assert.throws(() => assertSameList(inc + rust.replace('"warm.rs", ', ''), ['base.rs', 'warm.rs', 'main.rs']), /in content or in order/);
  assert.throws(() => assertSameList(inc + 'static APP_FILES: [&str; 3] = LIST;\n', ['base.rs', 'warm.rs', 'main.rs']), /cannot read/);
});
