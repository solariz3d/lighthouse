// touched-tests.test.js - run with: node touched-tests.test.js
//
// Each test builds a throwaway git repository, commits a base, commits a change on top, and points
// touched-tests.js at it through JS_SUITE_ROOT (the same seam js-suite.test.js uses). Every case
// is read off the tool's real output and exit code.
//
// The cases that matter most are the ones where a wrong selection would not be visible: a
// changed file that no test reads must be named, and a run that selects nothing must not exit 0.

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

let pass = 0, fail = 0;
function test(name, fn) {
  try { fn(); console.log(`  ok   ${name}`); pass++; }
  catch (e) { console.log(`  FAIL ${name}\n       ${e.message}`); fail++; }
}

const TOOL = path.join(__dirname, 'touched-tests.js');
const GREEN = 'console.log("1 passed, 0 failed");';
const FAILING = 'console.log("0 passed, 1 failed");process.exit(1);';

function git(dir, ...args) {
  return execFileSync('git', ['-c', 'user.name=fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'core.autocrlf=false', ...args],
    { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
function write(dir, files) {
  for (const [rel, body] of Object.entries(files)) {
    const p = path.join(dir, rel);
    if (body === null) { fs.rmSync(p); continue; }
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, body);
  }
}
// The base tree every case starts from. Each name below is read by exactly the files the cases expect.
const BASE = {
  'lib/core.js': 'module.exports = 1;\n',
  'tools/alpha.js': 'module.exports = 2;\n',
  'tools/alpha.test.js': `require('./alpha.js');\n${GREEN}\n`,
  'tools/mid.js': "require('../lib/core.js');\n",
  'tools/mid.test.js': `require('./mid');\n${GREEN}\n`,
  'tools/mentions.js': '// only mentions core.js in a comment; it does not require it\n',
  'tools/mentions.test.js': `require('./mentions.js');\n${GREEN}\n`,
  'tools/brief.test.js': `const p = require('path').join(__dirname, '..', 'docs', 'brief.md');\n${GREEN}\n`,
  'tools/other.test.js': `${GREEN}\n`,
  'tools/my-alpha.test.js': `// names my-alpha.js only, a different file\n${GREEN}\n`,
  'docs/brief.md': 'a brief\n',
  'notes/lonely.txt': 'nobody reads this\n',
  'old_evidence/alpha.test.js': `require('../tools/alpha.js');\n${FAILING}\n`,
  'consonance/src-tauri/src/main.rs': 'mod graph_gates; mod cut;\n',
  'consonance/src-tauri/src/graph_gates.rs': '// gates\n',
  'consonance/src-tauri/src/cut.rs': 'const SRC: &str = include_str!("graph_gates.rs");\n',
  'consonance/src-tauri/src/talks.rs': '// only cites graph_gates.rs in a comment\n',
  'tools/commentonly.test.js': `// the wording lives in brief.md; this test never opens it\n${GREEN}\n`,
  'consonance/src-tauri/src/lonely.rs': '// nothing names this\n',
  'consonance/src-tauri/src/bin/probe.rs': '#[path = "../graph_gates.rs"]\nmod graph_gates;\n',
  'consonance/src-tauri/tests/arch.rs': 'const G: &str = include_str!("../src/graph_gates.rs");\n',
};
// Returns { root, base } with the change committed on top of the base.
function repo(change, baseExtra) {
  const root = require('./scratch.js').mkdtemp('touched-');
  git(root, 'init', '-q');
  write(root, { ...BASE, ...(baseExtra || {}) });
  git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'base');
  const base = git(root, 'rev-parse', 'HEAD');
  if (change) { write(root, change); git(root, 'add', '-A'); git(root, 'commit', '-q', '--allow-empty', '-m', 'change'); }
  return { root, base };
}
function run(root, args, nodeArgs = []) {
  try {
    const out = execFileSync(process.execPath, [...nodeArgs, TOOL, ...args], {
      env: { ...process.env, JS_SUITE_ROOT: root }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { code: 0, out, err: '' };
  } catch (e) {
    return { code: e.status, out: e.stdout || '', err: e.stderr || '' };
  }
}
// The test files a --list run selected, from its `run  <file>` lines.
function selected(out) {
  return out.split('\n').filter((l) => /^run\s+/.test(l)).map((l) => l.replace(/^run\s+/, '').split(/\s+/)[0].replace(/\\/g, '/')).sort();
}

test('a change to a tool selects the test that reads it, and not the others', () => {
  const { root, base } = repo({ 'tools/alpha.js': 'module.exports = 3;\n' });
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 0, r.out + r.err);
  assert.deepStrictEqual(selected(r.out), ['tools/alpha.test.js'], r.out);
});

test('a test that names a different file with a similar name is not selected', () => {
  const { root, base } = repo({ 'tools/alpha.js': 'module.exports = 3;\n' });
  assert.ok(!selected(run(root, ['--base', base, '--list']).out).includes('tools/my-alpha.test.js'));
});

test('a test that reads the changed file through another module is selected, and says through which', () => {
  const { root, base } = repo({ 'lib/core.js': 'module.exports = 9;\n' });
  const r = run(root, ['--base', base, '--list']);
  assert.deepStrictEqual(selected(r.out), ['tools/mid.test.js'], r.out);
  assert.match(r.out, /tools\/mid\.test\.js.*tools\/mid\.js.*lib\/core\.js/, 'the reason must name the chain');
});

test('a module that only mentions a changed file, without requiring it, does not carry the change to its test', () => {
  const { root, base } = repo({ 'lib/core.js': 'module.exports = 9;\n' });
  assert.ok(!selected(run(root, ['--base', base, '--list']).out).includes('tools/mentions.test.js'));
});

test('a test that reads a changed non-JS file by name is selected', () => {
  const { root, base } = repo({ 'docs/brief.md': 'a new brief\n' });
  assert.ok(selected(run(root, ['--base', base, '--list']).out).includes('tools/brief.test.js'));
});

test('a test that only cites a changed file in a comment is not selected', () => {
  const { root, base } = repo({ 'docs/brief.md': 'a new brief\n' });
  assert.ok(!selected(run(root, ['--base', base, '--list']).out).includes('tools/commentonly.test.js'));
});

test('a changed test file selects itself', () => {
  const { root, base } = repo({ 'tools/other.test.js': `// edited\n${GREEN}\n` });
  assert.deepStrictEqual(selected(run(root, ['--base', base, '--list']).out), ['tools/other.test.js']);
});

test('a test under a *_evidence directory is never selected', () => {
  const { root, base } = repo({ 'tools/alpha.js': 'module.exports = 3;\n' });
  assert.ok(!selected(run(root, ['--base', base, '--list']).out).some((f) => f.includes('_evidence')));
});

test('a changed file under a *_evidence directory is a record and selects nothing', () => {
  const { root, base } = repo({ 'old_evidence/alpha.test.js': `require('../tools/alpha.js');\n${GREEN}\n` });
  const r = run(root, ['--base', base, '--list']);
  assert.deepStrictEqual(selected(r.out), [], r.out);
  assert.strictEqual(r.code, 3, r.out + r.err);
});

test('a changed file no test reads is named as unread beside the tests that were selected', () => {
  const { root, base } = repo({ 'tools/alpha.js': 'module.exports = 3;\n', 'notes/lonely.txt': 'still alone\n' });
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 0, r.out + r.err);
  assert.match(r.out, /^unread\s+notes\/lonely\.txt/m, r.out);
  assert.match(r.out, /1 changed file read by no test/, r.out);
});

test('a changed tool whose test also changed is read, not listed as unread', () => {
  const { root, base } = repo({ 'tools/alpha.js': 'module.exports = 3;\n', 'tools/alpha.test.js': `require('./alpha.js');\n// edited\n${GREEN}\n` });
  const r = run(root, ['--base', base, '--list']);
  assert.doesNotMatch(r.out, /^unread\s+tools\/alpha\.js/m, r.out);
});

test('a changed file a test reads only by name is not listed as unread', () => {
  const { root, base } = repo({ 'docs/brief.md': 'a new brief\n' });
  assert.doesNotMatch(run(root, ['--base', base, '--list']).out, /^unread\s+docs\/brief\.md/m);
});

test('two changed modules one test requires are both read', () => {
  const { root } = repo({
    'lib/p.js': 'module.exports = 1;\n',
    'lib/q.js': 'module.exports = 1;\n',
    'tools/pq.js': "require('../lib/p.js');\nrequire('../lib/q.js');\n",
    'tools/pq.test.js': `require('./pq.js');\n${GREEN}\n`,
  });
  write(root, { 'lib/p.js': 'module.exports = 2;\n', 'lib/q.js': 'module.exports = 2;\n' });
  git(root, 'add', '-A'); git(root, 'commit', '-q', '-m', 'both');
  const r = run(root, ['--base', git(root, 'rev-parse', 'HEAD~1'), '--list']);
  assert.doesNotMatch(r.out, /^unread\s/m, r.out);
});

test('a change that no test reads selects nothing and does not exit 0', () => {
  const { root, base } = repo({ 'notes/lonely.txt': 'still alone\n' });
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 3, `a run that checks nothing must not pass:\n${r.out}${r.err}`);
  assert.deepStrictEqual(selected(r.out), []);
  assert.match(r.out, /^unread\s+notes\/lonely\.txt/m, r.out);
  assert.match(r.out + r.err, /checked nothing/i);
});

test('an empty diff selects nothing and does not exit 0', () => {
  const { root, base } = repo(null);
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 3, r.out + r.err);
  assert.match(r.out + r.err, /0 files changed/);
});

test('a deleted file still selects the tests that name it', () => {
  const { root, base } = repo({ 'lib/core.js': null });
  const r = run(root, ['--base', base, '--list']);
  assert.deepStrictEqual(selected(r.out), ['tools/mid.test.js'], r.out);
  assert.match(r.out, /deleted.*lib\/core\.js|lib\/core\.js.*deleted/, r.out);
});

test('a deleted test file is reported, not run', () => {
  const { root, base } = repo({ 'tools/other.test.js': null });
  const r = run(root, ['--base', base, '--list']);
  assert.ok(!selected(r.out).includes('tools/other.test.js'), r.out);
  assert.match(r.out, /^deleted test\s+tools\/other\.test\.js/m, r.out);
});

test('a base that is not a commit fails loudly with exit 2', () => {
  const { root } = repo(null);
  const r = run(root, ['--base', 'not-a-sha-at-all', '--list']);
  assert.strictEqual(r.code, 2, r.out + r.err);
  assert.match(r.err, /not-a-sha-at-all/);
});

test('no --base is a usage error, exit 2', () => {
  const { root } = repo(null);
  assert.strictEqual(run(root, ['--list']).code, 2);
});

test('a changed Rust module gives a cargo filter for it and for the modules that name its file', () => {
  const { root, base } = repo({ 'consonance/src-tauri/src/graph_gates.rs': '// gates, changed\n' });
  const r = run(root, ['--base', base, '--list']);
  const line = (r.out.match(/^cargo\s+.*--bin consonance.*$/m) || [''])[0];
  assert.ok(line, `no cargo line:\n${r.out}`);
  assert.match(line, / graph_gates::/);
  assert.match(line, / cut::/);
  assert.doesNotMatch(line, /lonely::/);
  assert.doesNotMatch(line, /talks::/, 'a module that only cites the file in a comment does not read it');
});

test('the probe bins and integration tests that read a changed Rust file run together in one unfiltered command', () => {
  const { root, base } = repo({ 'consonance/src-tauri/src/graph_gates.rs': '// gates, changed\n' });
  const lines = run(root, ['--base', base, '--list']).out.split('\n').filter((l) => /^cargo\s/.test(l));
  assert.strictEqual(lines.length, 2, lines.join('\n'));
  assert.match(lines[1], /--bin probe --test arch$/, lines[1]);
});

test('a changed main.rs is reported as the whole crate, not narrowed', () => {
  const { root, base } = repo({ 'consonance/src-tauri/src/main.rs': 'mod graph_gates; mod cut; // changed\n' });
  const r = run(root, ['--base', base, '--list']);
  assert.match(r.out, /^whole crate\s+consonance\/src-tauri\/src\/main\.rs/m, r.out);
});

// A main.rs with two test modules (lines 4-8 and 11-19), production code at line 2, at line 9 (right after a module closes)
// and in a production module (lines 21-23), for the per-module rows.
const MAIN_LINES = [
  'mod graph_gates; mod cut;',
  'fn helper() -> &\'static str { "docs/top.md" }',
  '',
  '#[cfg(test)]',
  'mod brief_tests {',
  '    #[test]',
  '    fn reads() { let _ = std::fs::read_to_string("docs/room.md"); }',
  '}',
  'fn more() {}',
  '#[cfg(test)]',
  'mod other_tests {',
  '    // cites `room.md` and `top.md` in a doc span only',
  '    #[test]',
  '    fn x() {',
  '        assert_eq!(super::helper().len(), 11);',
  '    }',
  '    #[test]',
  '    fn y() { assert!(true); }',
  '}',
  '',
  'mod helpers {',
  '    pub fn n() -> u32 { 1 }',
  '}',
];
const MAIN = { 'consonance/src-tauri/src/main.rs': MAIN_LINES.join('\n') + '\n', 'docs/room.md': 'read by brief_tests only\n', 'docs/top.md': 'named by main.rs outside a test module\n' };
const mainWith = (edit) => { const l = [...MAIN_LINES]; edit(l); return { 'consonance/src-tauri/src/main.rs': l.join('\n') + '\n' }; };
const cargoLine = (out) => (out.match(/^cargo\s+.*--bin consonance.*$/m) || [''])[0];

test('a main.rs test module that names a changed file in a string literal adds its own filter, and only its own', () => {
  const { root, base } = repo({ 'docs/room.md': 'changed\n' }, MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 0, r.out + r.err);
  assert.match(cargoLine(r.out), / -- brief_tests::$/, r.out);
  assert.doesNotMatch(r.out, /^unread\s+docs\/room\.md/m, r.out);
});

test('a main.rs change inside a test module adds that module\'s filter and is not the whole crate', () => {
  const { root, base } = repo(mainWith((l) => { l[14] = '        assert_eq!(super::helper().len(), 12);'; }), MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 0, r.out + r.err);
  assert.match(cargoLine(r.out), / -- other_tests::$/, r.out);
  assert.doesNotMatch(r.out, /^whole crate/m, r.out);
  assert.doesNotMatch(r.out, /^unread\s+consonance\/src-tauri\/src\/main\.rs/m, r.out);
});

test('a main.rs line deleted inside a test module adds that module\'s filter', () => {
  const { root, base } = repo(mainWith((l) => { l.splice(17, 1); }), MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.match(cargoLine(r.out), / -- other_tests::$/, r.out);
  assert.doesNotMatch(r.out, /^whole crate/m, r.out);
});

test('a main.rs line deleted just after a test module closes is outside it: the whole crate', () => {
  const { root, base } = repo(mainWith((l) => { l.splice(8, 1); }), MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.match(r.out, /^whole crate\s+consonance\/src-tauri\/src\/main\.rs\s.*:8\b/m, r.out);
});

test('a main.rs change outside every test module stays the whole crate, beside the filter of a test module also changed', () => {
  const { root, base } = repo(mainWith((l) => { l[1] = 'fn helper() -> &\'static str { "docs/top2.md" }'; l[14] = '        assert_eq!(super::helper().len(), 12);'; l[21] = '    pub fn n() -> u32 { 2 }'; }), MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.match(r.out, /^whole crate\s+consonance\/src-tauri\/src\/main\.rs\s.*:2 :22\b/m, r.out);
  assert.match(cargoLine(r.out), / -- other_tests::$/, r.out);
});

test('a main.rs hunk that runs from inside a test module past its end adds the module and is the whole crate too', () => {
  const { root, base } = repo(mainWith((l) => { l[6] = '    fn reads() { let _ = std::fs::read("docs/room.md"); }'; l[7] = '} '; l[8] = 'fn more() { let _ = 1; }'; }), MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.match(cargoLine(r.out), / -- brief_tests::$/, r.out);
  assert.match(r.out, /^whole crate\s+consonance\/src-tauri\/src\/main\.rs\s.*:7\b/m, r.out);
});

test('a changed file main.rs names outside a test module is said to be not narrowed, with the line', () => {
  const { root, base } = repo({ 'docs/top.md': 'changed\n' }, MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.match(r.out, /^not narrowed\s+docs\/top\.md\s.*main\.rs:2\b/m, r.out);
});

// D752 gates2 (E's review): main.rs's own tests read main.rs as text (include_str!("main.rs"), then src.find of a signature), so an edit inside one test
// module can change what another module's test reads. Lines 24-29 add such a module to MAIN.
const SELF_LINES = [...MAIN_LINES, '#[cfg(test)]', 'mod self_tests {', '    const SRC: &str = include_str!("main.rs");', '    #[test]', '    fn finds() { assert!(SRC.find("fn helper(").is_some()); }', '}'];
const SELF = { ...MAIN, 'consonance/src-tauri/src/main.rs': SELF_LINES.join('\n') + '\n' };
const selfWith = (edit) => { const l = [...SELF_LINES]; edit(l); return { 'consonance/src-tauri/src/main.rs': l.join('\n') + '\n' }; };

test('RED (E, D752 review): a main.rs change inside a test module is not narrowed when a test reads main.rs as text, naming the line that reads it', () => {
  const { root, base } = repo(selfWith((l) => { l[14] = '        assert_eq!(super::helper().len(), 12);'; }), SELF);
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 0, r.out + r.err);
  assert.match(r.out, /^not narrowed\s+consonance\/src-tauri\/src\/main\.rs\s.*main\.rs:26\b/m, r.out);
});

test('RED (edge): a test that reads main.rs by its path ("src/main.rs") also keeps a main.rs test-module change from being narrowed', () => {
  const lines = [...MAIN_LINES, '#[cfg(test)]', 'mod path_tests {', '    #[test]', '    fn reads() { let _ = std::fs::read_to_string("src/main.rs"); }', '}'];
  const { root, base } = repo((() => { const l = [...lines]; l[14] = '        assert_eq!(super::helper().len(), 12);'; return { 'consonance/src-tauri/src/main.rs': l.join('\n') + '\n' }; })(), { ...MAIN, 'consonance/src-tauri/src/main.rs': lines.join('\n') + '\n' });
  const r = run(root, ['--base', base, '--list']);
  assert.match(r.out, /^not narrowed\s+consonance\/src-tauri\/src\/main\.rs\s.*main\.rs:27\b/m, r.out);
});

test('a main.rs that no test reads as text stays narrowed: a test-module change gives no not-narrowed line', () => {
  const { root, base } = repo(mainWith((l) => { l[14] = '        assert_eq!(super::helper().len(), 12);'; }), MAIN);
  const r = run(root, ['--base', base, '--list']);
  assert.doesNotMatch(r.out, /^not narrowed\s+consonance\/src-tauri\/src\/main\.rs/m, r.out);
  assert.match(cargoLine(r.out), / -- other_tests::$/, r.out);
});

// The app's own files are the list in app-src.js. These rows run the tool with that list set to base.rs and main.rs, so they
// say the same thing whatever the real list holds. base.rs: production code at line 1, a test module at lines 2-6.
const BASE_RS = 'consonance/src-tauri/src/base.rs';
const BASE_LINES = [
  'fn low() -> u32 { 1 }',
  '#[cfg(test)]',
  'mod base_tests {',
  '    #[test]',
  '    fn reads() { let _ = std::fs::read_to_string("docs/room.md"); }',
  '}',
];
const SPLIT = { ...MAIN, 'consonance/src-tauri/src/main.rs': 'include!("base.rs");\n' + MAIN_LINES.join('\n') + '\n', [BASE_RS]: BASE_LINES.join('\n') + '\n' };
const baseWith = (edit) => { const l = [...BASE_LINES]; edit(l); return { [BASE_RS]: l.join('\n') + '\n' }; };
function runSplit(root, args) {
  const pre = path.join(require('./scratch.js').mkdtemp('touched-list-'), 'list.js');
  fs.writeFileSync(pre, `const a = require(${JSON.stringify(path.join(__dirname, 'app-src.js'))}).APP_FILES;\na.splice(0, a.length, 'base.rs', 'main.rs');\n`);
  return run(root, args, ['--require', pre]);
}

test('a changed app file other than main.rs gets main.rs\'s treatment: whole crate outside a test module, that module\'s filter inside one, never a filter of its own name', () => {
  const out = repo(baseWith((l) => { l[0] = 'fn low() -> u32 { 2 }'; }), SPLIT);
  const o = runSplit(out.root, ['--base', out.base, '--list']);
  assert.match(o.out, /^whole crate\s+consonance\/src-tauri\/src\/base\.rs\s.*:1\b/m, o.out + o.err);
  assert.doesNotMatch(o.out, /base::/, o.out);
  const inside = repo(baseWith((l) => { l[4] = '    fn reads() { let _ = std::fs::read("docs/room.md"); }'; }), SPLIT);
  const i = runSplit(inside.root, ['--base', inside.base, '--list']);
  assert.match(cargoLine(i.out), / -- base_tests::$/, i.out + i.err);
  assert.doesNotMatch(i.out, /^(whole crate|not narrowed|unread)\s/m, i.out);
  // a file that test modules of both app files name gives both filters
  const doc = repo({ 'docs/room.md': 'changed\n' }, SPLIT);
  const d = runSplit(doc.root, ['--base', doc.base, '--list']);
  assert.match(cargoLine(d.out), / -- base_tests:: brief_tests::$/, d.out + d.err);
});

test('a changed app file selects the tests that read the app\'s source through app-src.js, and says so; another Rust file does not', () => {
  const extra = { ...SPLIT, 'consonance/tools/app-src.js': 'module.exports = 1;\n', 'tools/reader.test.js': `require('../consonance/tools/app-src.js');\n${GREEN}\n` };
  const main = 'consonance/src-tauri/src/main.rs';
  for (const [rel, change] of [[BASE_RS, baseWith((l) => { l[0] = 'fn low() -> u32 { 2 }'; })], [main, { [main]: SPLIT[main].replace('fn more() {}', 'fn more() { }') }]]) {
    const { root, base } = repo(change, extra);
    const r = runSplit(root, ['--base', base, '--list']);
    assert.deepStrictEqual(selected(r.out), ['tools/reader.test.js'], rel + ':\n' + r.out + r.err);
    assert.ok(r.out.includes('<- requires consonance/tools/app-src.js <- requires ' + rel), 'the reason must name the chain:\n' + r.out);
  }
  const { root, base } = repo({ 'consonance/src-tauri/src/lonely.rs': '// changed\n' }, extra);
  assert.deepStrictEqual(selected(runSplit(root, ['--base', base, '--list']).out), []);
});

test('a Rust-only change is not "checked nothing": the cargo filter is its check', () => {
  const { root, base } = repo({ 'consonance/src-tauri/src/lonely.rs': '// changed\n' });
  const r = run(root, ['--base', base, '--list']);
  assert.strictEqual(r.code, 0, r.out + r.err);
  assert.match(r.out, /^cargo\s+.*-- lonely::$/m, r.out);
});

test('a run executes exactly the selected tests through js-suite and exits 0 when they are green', () => {
  const { root, base } = repo({ 'tools/alpha.js': 'module.exports = 3;\n' });
  const r = run(root, ['--base', base]);
  assert.strictEqual(r.code, 0, r.out + r.err);
  assert.match(r.out, /js-suite: 1 green .*\(of 1\)/, r.out);
});

test('a run whose selected test is red exits 1', () => {
  const { root, base } = repo({ 'tools/alpha.js': 'module.exports = 3;\n', 'tools/alpha.test.js': `require('./alpha.js');\n${FAILING}\n` });
  const r = run(root, ['--base', base]);
  assert.strictEqual(r.code, 1, r.out + r.err);
  assert.match(r.out, /1 failed/, r.out);
});

console.log(`\ntouched-tests-self: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
