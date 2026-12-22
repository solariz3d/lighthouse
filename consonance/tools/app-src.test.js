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

test('the text is each file\'s text, in the order of the list', () => {
  const real = A.APP_FILES.map((f) => fs.readFileSync(path.join(A.SRC_DIR, f), 'utf8')).map((s) => (s.endsWith('\n') ? s : s + '\n'));
  assert.ok(A.readAppSrc() === real.join(''), 'readAppSrc() is not the listed files joined in order');
  assert.match(A.readAppSrc(), /^fn main\(\)/m, 'the app\'s own source has no fn main: this is not the app');
  const dir = srcDir({ 'zeta.rs': 'fn z() {}', 'alpha.rs': 'fn a() {}\n', 'main.rs': 'fn main() {}\n', 'other.rs': 'fn unlisted() {}\n' });
  withFiles(['zeta.rs', 'alpha.rs', 'main.rs'], () => {
    assert.strictEqual(A.readAppSrc(dir), 'fn z() {}\nfn a() {}\nfn main() {}\n');
    assert.deepStrictEqual(A.appFiles(dir), ['zeta.rs', 'alpha.rs', 'main.rs'].map((f) => path.join(dir, f)));
  });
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
