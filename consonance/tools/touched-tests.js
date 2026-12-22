#!/usr/bin/env node
// touched-tests.js - run the tests that read what changed, before the full check (D751, lever 4 of the speed map).
//
// WHY. A red that only shows on the merged tree used to surface 45 minutes into the full check. Running the tests that
// read the changed files first shows it in minutes. This is not the full check and does not replace it: it only orders
// the likely reds first.
//
//   node consonance/tools/touched-tests.js --base <sha> [--head <rev>] [--list] [--no-cargo]
//
//   --base      the commit the change is measured from (the lap's base sha). Required.
//   --head      the other end of the diff; default HEAD of this tree (the merged tree when run from it).
//   --list      print the selection and the cargo commands; run nothing.
//   --no-cargo  run the JS selection only; print the cargo commands without running them.
//
// THE TREE is the checkout this file sits in, or JS_SUITE_ROOT when set (js-suite's own seam, for fixture trees).
//
// WHAT "READS" MEANS, and it is a text rule, not a parse:
//   1. THE AFFECTED SET is the changed files plus every JS file (.js .mjs .cjs) that requires or imports one of them by
//      a relative spec, to any depth. Only a require or import carries a change on: a module that merely MENTIONS a name
//      (a comment, a format string) does not, or one hub that names main.rs would pull in most of the suite.
//   2. A TEST IS SELECTED when it changed, when it is in the affected set, or when its text names an affected file: the
//      basename as a whole name (`alpha.js`, not `my-alpha.js` or `alpha.json`), or a relative module spec without the
//      extension (`require('./alpha')`). That last hop is by name because tests spawn tools and read files by path.
//      The chain is printed beside each selected test.
//   3. A test under a *_evidence directory, node_modules, .git, target, gen, __pycache__ or attic is never selected,
//      and a changed file under one is a record that selects nothing (js-suite's own skip rule).
// What this does NOT cover, said here so a short list is not read as a safe one:
//   - a test that reads files by walking a directory (a sweep such as heavy-run.test.js's WIRING row, portable-paths,
//     gen-consumer) and never names the changed file. The full check is what catches those.
//   - a tool that SPAWNS a changed tool by name (rather than requiring it): its tests are not selected, only the tests
//     that name the changed tool themselves.
//   - a basename shared by two files (two index.js, or map C.md and a fixture C.md) selects the readers of both: more
//     runs, never fewer.
//
// RUST (consonance/src-tauri). A changed src/<m>.rs gives the libtest filter `<m>::` for `--bin consonance`; a src
// file other than the app's own that names a changed file's basename (an include_str!, a path) adds its own filter. A changed
// src/bin/<b>.rs, or one that names a changed file (its #[path]), gives `--bin <b>`; tests/<t>.rs gives `--test <t>`.
// THE APP'S OWN FILES are main.rs and the files split out of it (APP_FILES in app-src.js; main.rs includes them, so their
// modules sit at the crate root). "main.rs" below means each of them. A JS test that reads them through app-src.js names
// none of them, so a changed app file counts as one app-src.js requires: the readers of app-src.js are selected.
// main.rs is narrowed by its top-level test modules (`#[cfg(test)] mod <name> {`, where most of the crate's tests live):
//   - a test module that names a changed file in a string literal ("COMMITTEE.md", "brief/COMMITTEE.md") adds `<name>::`;
//   - a changed main.rs adds `<name>::` for each test module whose line range holds a changed hunk (head-side lines).
// What main.rs cannot be narrowed to is said, not dropped: a changed hunk outside every test module (production code,
// whose tests may sit in any module) keeps the `whole crate` line with its lines, and a changed file that main.rs names
// outside a test module gets a `not narrowed` line with main.rs's lines. A main.rs whose tests read main.rs itself as
// text (a string literal naming main.rs: include_str!("main.rs"), "src/main.rs") is not narrowed either, even when every
// hunk sits in a test module: an edit in one module can change what another's test reads (D752 gates2, E's review). It
// keeps the module filters and gets a `not narrowed` line with the lines that read it. A module is read as rustfmt lays it out: `mod`
// in column 0, closed by the first `}` alone in column 0; a raw string that ends a block early leaves the rest of it
// outside every module, which reads as the whole crate: more, never fewer. lib.rs, Cargo.toml and build.rs are not
// narrowed: those are the whole crate, and the full cargo test covers them.
// A filter is a substring of the test path, so it may also match a nested module of the same name: more, never fewer.
//
// OUTPUT. One line per changed file, one `run <test>  <- <chain>` line per selected test, one `unread <file>` line for
// each changed file no test and no cargo filter reads, one `whole crate` or `not narrowed` line for each main.rs
// reading this could not narrow (RUST, above), one `cargo ...` line per cargo command. Then js-suite's own
// report for the selection (js-suite.js --files-from) and each cargo command's `test result` lines.
//
// EXIT. 0 every selected test green (unread files are listed, not failed: hand-backs and maps have no tests). 1 a
// selected test or a cargo command not green. 2 usage or git error. 3 the selection is empty (an empty diff, or nothing
// reads any changed file): a run that checked nothing must not read as a pass.

'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const ROOT = process.env.JS_SUITE_ROOT || path.resolve(__dirname, '..', '..');
const SKIP_DIRS = new Set(['node_modules', '.git', 'target', 'gen', '__pycache__', 'attic']);   // js-suite.js's set
const EVIDENCE_SUFFIX = '_evidence';
const JS_EXT = /\.(c|m)?js$/;
const CRATE = 'consonance/src-tauri';
const CRATE_BIN = 'consonance';
const APP_SRC = 'consonance/tools/app-src.js';
const APP_RS = require('./app-src.js').APP_FILES.map((f) => CRATE + '/src/' + f);   // the app's own files, one treatment

function fail(msg) { process.stderr.write('touched-tests: ' + msg + '\n'); process.exit(2); }

function parseArgs(argv) {
  const o = { base: null, head: 'HEAD', list: false, cargo: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--base' || a === '--head') {
      const v = argv[++i];
      if (!v || v.startsWith('--')) fail(`${a} needs a value`);
      o[a.slice(2)] = v;
    } else if (a === '--list') o.list = true;
    else if (a === '--no-cargo') o.cargo = false;
    else fail(`unknown argument ${a}. Usage: touched-tests.js --base <sha> [--head <rev>] [--list] [--no-cargo]`);
  }
  if (!o.base) fail('--base <sha> is required: the commit the change is measured from');
  return o;
}

function git(args) {
  const r = spawnSync('git', ['-C', ROOT, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true });
  if (r.error) fail(`git could not run: ${r.error.message}`);
  if (r.status !== 0) fail(`git ${args.join(' ')} failed (exit ${r.status}): ${(r.stderr || '').trim()}`);
  return r.stdout;
}

// [{ status, path }] for every path the diff touches. A rename counts as its old path deleted and its new path added,
// so the readers of either are found.
function changedFiles(base, head) {
  for (const rev of [base, head]) git(['rev-parse', '--verify', '--quiet', rev + '^{commit}']);
  const out = git(['diff', '--name-status', '-z', '--no-renames', base, head]);
  const parts = out.split('\0').filter((s) => s !== '');
  const files = [];
  for (let i = 0; i + 1 < parts.length; i += 2) files.push({ status: parts[i][0], path: parts[i + 1].replace(/\\/g, '/') });
  return files;
}

function walk(dir, out) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name) || e.name.endsWith(EVIDENCE_SUFFIX)) continue;
      walk(p, out);
    } else if (e.isFile()) out.push(path.relative(ROOT, p).replace(/\\/g, '/'));
  }
  return out;
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// The regex that says a text names `rel`: a string literal that IS the basename or ENDS in /basename or \basename
// ('main.rs', "src/main.rs", `${dir}/main.rs`, include_str!("main.rs"), #[path = "../capture.rs"]), or a relative module
// spec without the extension (require('./alpha')). A comment that cites a file is not a read of it: on the D750 diff,
// 39 of the 74 tests that mention main.rs did so only in comments.
function namePattern(rel) {
  const base = path.posix.basename(rel);
  const alts = [`['"\`](?:[^'"\`\\n]*[/\\\\])?${esc(base)}['"\`]`];
  if (JS_EXT.test(base)) {
    const stem = base.replace(JS_EXT, '');
    alts.push(`['"\`]\\.{1,2}/(?:[^'"\`\\s]*/)?${esc(stem)}['"\`]`);
  }
  return new RegExp(alts.join('|'));
}

const texts = new Map();
function text(rel) {
  if (!texts.has(rel)) {
    let t = '';
    try { t = fs.readFileSync(path.join(ROOT, rel), 'utf8'); } catch { t = ''; }
    texts.set(rel, t);
  }
  return texts.get(rel);
}

// The relative modules a JS file requires or imports, resolved to tree paths (exact, then .js/.mjs/.cjs, then index.js).
const SPEC = /(?:\brequire\s*\(|\bimport\s*\(|\bfrom)\s*['"`](\.{1,2}\/[^'"`]+)['"`]/g;
function requires(rel, exists) {
  const out = [];
  const t = text(rel);
  for (const m of t.matchAll(SPEC)) {
    const p = path.posix.normalize(path.posix.join(path.posix.dirname(rel), m[1]));
    const hit = [p, p + '.js', p + '.mjs', p + '.cjs', p + '/index.js'].find((c) => exists.has(c));
    if (hit) out.push(hit);
  }
  if (rel === APP_SRC) out.push(...APP_RS);   // it reads each of them, by a path it builds
  return out;
}

// The affected set: the changed files, and every JS file that requires one of them, to any depth. Only a require or
// import carries the change onward; a file that only MENTIONS a name (a comment, a format string) does not.
// Returns Map(file -> the file it requires that brought it in); the changed files themselves map to nothing.
function affectedBy(sources, jsFiles, exists) {
  const dependents = new Map();
  for (const f of jsFiles) for (const d of requires(f, exists)) {
    if (!dependents.has(d)) dependents.set(d, []);
    dependents.get(d).push(f);
  }
  const via = new Map();
  const seen = new Set(sources);
  const queue = [...sources];
  while (queue.length) {
    const cur = queue.shift();
    for (const dep of dependents.get(cur) || []) {
      if (seen.has(dep)) continue;
      seen.add(dep); via.set(dep, cur); queue.push(dep);
    }
  }
  return { affected: [...seen], via, dependents };
}
// One source's own dependents, to any depth, itself included.
function dependentsOf(source, dependents) {
  const seen = new Set([source]);
  const queue = [source];
  while (queue.length) for (const d of dependents.get(queue.shift()) || []) if (!seen.has(d)) { seen.add(d); queue.push(d); }
  return seen;
}
function chain(f, via) {
  const out = [];
  for (let cur = f; via.has(cur); cur = via.get(cur)) out.push(via.get(cur));
  return out;
}

// Each test file that names an affected file -> every affected file it names. One combined pass per test first, so a
// test that names nothing costs one regex.
function testsNaming(affected, testFiles) {
  const pats = affected.map((a) => [a, namePattern(a)]);
  const out = new Map();
  if (!pats.length) return out;
  const any = new RegExp(pats.map(([, re]) => re.source).join('|'));
  for (const t of testFiles) {
    const body = text(t);
    if (!any.test(body)) continue;
    const hits = pats.filter(([a, re]) => a !== t && re.test(body)).map(([a]) => a);
    if (hits.length) out.set(t, hits);
  }
  return out;
}

// The cargo target and filter a Rust-side file gives, or null when it is not narrowed (the app's own files, Cargo.toml, build.rs).
function rustTarget(rel) {
  if (!rel.startsWith(CRATE + '/')) return null;
  const r = rel.slice(CRATE.length + 1);
  let m;
  if ((m = /^src\/bin\/([^/]+)\.rs$/.exec(r))) return { args: ['--bin', m[1]], filter: null };
  if ((m = /^tests\/([^/]+)\.rs$/.exec(r))) return { args: ['--test', m[1]], filter: null };
  if (APP_RS.includes(rel) || r === 'src/lib.rs') return null;
  if ((m = /^src\/(?:.*\/)?([^/]+)\/mod\.rs$/.exec(r))) return { args: ['--bin', CRATE_BIN], filter: m[1] + '::' };
  if ((m = /^src\/(?:.*\/)?([^/]+)\.rs$/.exec(r))) return { args: ['--bin', CRATE_BIN], filter: m[1] + '::' };
  return null;
}

// An app file's top-level test modules, [{ name, start, end }] with 1-based inclusive line ranges: `mod <name> {` in column 0
// under a #[cfg(test)] attribute, closed by the first line that is `}` alone in column 0. A block that never closes ends
// the reading: nothing after it is placed in a module.
function testModules(src) {
  const lines = src.split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^(?:pub(?:\([a-z]+\))? )?mod ([A-Za-z_][A-Za-z0-9_]*)\s*\{/.exec(lines[i]);
    if (!m) continue;
    let test = false;
    for (let k = i - 1; k >= 0 && /^\s*(?:#\[|\/\/)/.test(lines[k]); k--) if (/^#\[cfg\(test\)\]/.test(lines[k].trim())) test = true;
    let j = i + 1;
    while (j < lines.length && !/^\}\s*$/.test(lines[j])) j++;
    if (j >= lines.length) break;
    if (test) out.push({ name: m[1], start: i + 1, end: j + 1 });
    i = j;
  }
  return out;
}
// The head-side lines each hunk of one file's diff touches, [[lo, hi]]: a pure deletion is the gap [c, c+1] it sits in.
function hunks(base, head, rel) {
  const out = [];
  for (const m of git(['diff', '-U0', '--no-renames', '--no-color', base, head, '--', rel]).matchAll(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/gm)) {
    const c = Number(m[1]), d = m[2] === undefined ? 1 : Number(m[2]);
    out.push(d === 0 ? [c, c + 1] : [c, c + d - 1]);
  }
  return out;
}
// A Rust string literal that IS the basename or ends in /basename or \basename. Double quotes only: a backtick in Rust
// is a doc comment's code span, not a read.
function rustLiteral(rel) {
  return new RegExp('"(?:[^"\\n]*[/\\\\])?' + esc(path.posix.basename(rel)) + '"');
}

function cargoExe() {
  if (process.env.CARGO) return process.env.CARGO;
  const home = path.join(os.homedir(), '.cargo', 'bin', process.platform === 'win32' ? 'cargo.exe' : 'cargo');
  return fs.existsSync(home) ? home : 'cargo';
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const changed = changedFiles(opts.base, opts.head);
  console.log(`touched-tests: ${opts.base}..${opts.head} in ${ROOT}`);
  if (!changed.length) {
    console.log('touched-tests: 0 files changed between them, so there is nothing to select. This run checked nothing; it is not a pass.');
    process.exit(3);
  }

  const all = walk(ROOT, []);
  const jsFiles = all.filter((f) => JS_EXT.test(f));
  const testFiles = jsFiles.filter((f) => f.endsWith('.test.js'));
  const isSkipped = (p) => p.split('/').some((d) => SKIP_DIRS.has(d) || d.endsWith(EVIDENCE_SUFFIX));
  const selected = new Map();   // test -> reason
  const deletedTests = [];
  for (const c of changed) {
    console.log(`changed  ${c.status}  ${c.path}${c.status === 'D' ? '  (deleted)' : ''}${isSkipped(c.path) ? '  (a record under a skipped directory: selects nothing)' : ''}`);
    if (c.path.endsWith('.test.js')) {
      if (c.status === 'D') deletedTests.push(c.path);
      else if (!isSkipped(c.path)) selected.set(c.path, 'changed');
    }
  }
  // A deleted file is still a source: whoever still requires or names it is the likeliest red.
  const exists = new Set([...all, ...changed.filter((c) => c.status === 'D').map((c) => c.path)]);
  const sources = changed.map((c) => c.path).filter((p) => !isSkipped(p));
  const { affected, via, dependents } = affectedBy(sources, jsFiles, exists);
  for (const f of affected) {
    if (f.endsWith('.test.js') && via.has(f) && !selected.has(f)) {
      selected.set(f, '<- requires ' + chain(f, via).join(' <- requires '));
    }
  }
  const named = testsNaming(affected, testFiles);
  for (const [t, hits] of named) {
    if (selected.has(t)) continue;
    selected.set(t, '<- names ' + [hits[0], ...chain(hits[0], via)].join(' <- requires '));
  }
  // What the selected tests read, counted per changed file from ITS OWN dependents and every name a selected test
  // carries, not from the one chain printed beside a test: a test that changed, or that requires two changed modules,
  // reads every one of them.
  const readBy = new Set();
  for (const s of sources) {
    const deps = dependentsOf(s, dependents);
    if ([...selected.keys()].some((t) => deps.has(t) || (named.get(t) || []).some((a) => deps.has(a)))) readBy.add(s);
  }

  // Rust: the changed files' own targets, and the src/tests files that name a changed file.
  const rsFiles = all.filter((f) => f.startsWith(CRATE + '/') && f.endsWith('.rs') && !APP_RS.includes(f));
  const cargo = new Map();   // target args joined -> { args, filters:Set|null }
  const rustCovered = new Set();
  const notNarrowed = [];   // [{ path, why }]
  const namedOutside = [];  // [{ path, lines }]: changed files the app's own files name outside their test modules
  const addTarget = (t) => {
    const key = t.args.join(' ');
    if (!cargo.has(key)) cargo.set(key, { args: t.args, filters: t.filter ? new Set() : null });
    const e = cargo.get(key);
    if (t.filter && e.filters) e.filters.add(t.filter);
  };
  // The app's own files as they are at the head, the side the hunks' line numbers are on; one the tree does not have is left out.
  const apps = APP_RS.filter((p) => git(['ls-tree', '--name-only', opts.head, '--', p]).trim()).map((p) => {
    const lines = git(['show', `${opts.head}:${p}`]).split('\n'), mods = testModules(lines.join('\n'));
    return { path: p, name: path.posix.basename(p), lines, mods, modAt: (n) => mods.find((m) => m.start <= n && n <= m.end) };
  });
  // Their lines that name one of them in a string literal: a test reading the app's source as text (include_str!("main.rs"), then a
  // find of a signature), which an edit in any module can change. With any, a change to an app file is not narrowed to its modules.
  // The include!("x.rs"); line that compiles a file in reads no text and is not one.
  const appLits = APP_RS.map(rustLiteral);
  const selfReads = apps.flatMap((a) => a.lines.map((l, i) => (!/^include!\(/.test(l) && appLits.some((re) => re.test(l)) ? `${a.name}:${i + 1}` : '')).filter(Boolean));
  const readsItself = [];   // [{ path, lines }]
  const WHOLE = '(its own tests are not narrowed here: the full cargo test covers them)';
  for (const c of changed) {
    if (isSkipped(c.path)) continue;
    const t = rustTarget(c.path);
    const own = apps.find((a) => a.path === c.path);
    if (t && c.status !== 'D') { addTarget(t); rustCovered.add(c.path); }
    else if (own && c.status !== 'D') {
      const outside = [];
      for (const [lo, hi] of hunks(opts.base, opts.head, c.path)) {
        for (const m of own.mods) if (m.start <= hi && lo <= m.end) addTarget({ args: ['--bin', CRATE_BIN], filter: m.name + '::' });
        const m = own.modAt(lo);
        if (!m || hi > m.end) outside.push(lo);
      }
      if (outside.length) notNarrowed.push({ path: c.path, why: `(${outside.length} changed hunk${outside.length === 1 ? '' : 's'} outside every test module, at ${outside.slice(0, 8).map((n) => ':' + n).join(' ')}${outside.length > 8 ? ' …' : ''}: the tests of that code are not narrowed here; the full cargo test covers them)` });
      else if (selfReads.length) readsItself.push({ path: c.path, lines: selfReads });
      else rustCovered.add(c.path);
    }
    else if (APP_RS.includes(c.path) || (c.path.startsWith(CRATE + '/') && /(^|\/)(src\/lib\.rs|Cargo\.toml|build\.rs)$/.test(c.path))) notNarrowed.push({ path: c.path, why: WHOLE });
    if (!APP_RS.includes(c.path)) {
      const lit = rustLiteral(c.path), outsideLines = [];
      for (const a of apps) for (let i = 0; i < a.lines.length; i++) {
        if (!lit.test(a.lines[i])) continue;
        const m = a.modAt(i + 1);
        if (m) { addTarget({ args: ['--bin', CRATE_BIN], filter: m.name + '::' }); rustCovered.add(c.path); }
        else outsideLines.push(`${a.name}:${i + 1}`);
      }
      if (outsideLines.length) namedOutside.push({ path: c.path, lines: outsideLines });
    }
    const re = namePattern(c.path);
    for (const f of rsFiles) {
      if (f === c.path) continue;
      const ft = rustTarget(f);
      if (ft && re.test(text(f))) { addTarget(ft); rustCovered.add(c.path); }
    }
  }

  const unread = changed.filter((c) => !readBy.has(c.path) && !rustCovered.has(c.path) && !(c.status === 'D' && c.path.endsWith('.test.js')));

  const tests = [...selected.keys()].sort();
  for (const t of tests) console.log(`run  ${t}  ${selected.get(t)}`);
  for (const t of deletedTests) console.log(`deleted test  ${t}  (not run: it is gone at ${opts.head})`);
  for (const u of unread) console.log(`unread  ${u.path}`);
  for (const n of notNarrowed) console.log(`whole crate  ${n.path}  ${n.why}`);
  for (const n of readsItself) console.log(`not narrowed  ${n.path}  (the app's tests read its source as text, at ${n.lines.slice(0, 8).join(' ')}${n.lines.length > 8 ? ' …' : ''}: an edit in one test module can change what another module's test reads, so the module filters are not the whole check; the full cargo test covers them)`);
  for (const n of namedOutside) console.log(`not narrowed  ${n.path}  (the app's source names it outside every test module, at ${n.lines.slice(0, 8).join(' ')}${n.lines.length > 8 ? ' …' : ''}: the tests of that code are not selected here; the full cargo test covers them)`);
  // Two commands at most: --bin consonance with its module filters, and every unfiltered target (a probe bin, an
  // integration test) in one invocation, since a filter applies to every target in a command.
  const manifest = path.join(ROOT, CRATE, 'Cargo.toml');
  const entries = [...cargo.values()];
  const cmds = [];
  for (const e of entries.filter((x) => x.filters)) cmds.push([cargoExe(), 'test', '--manifest-path', manifest, ...e.args, '--', ...[...e.filters].sort()]);
  const whole = entries.filter((x) => !x.filters);
  if (whole.length) cmds.push([cargoExe(), 'test', '--manifest-path', manifest, ...whole.flatMap((x) => x.args)]);
  for (const c of cmds) console.log('cargo  ' + c.slice(1).join(' '));
  console.log(`\ntouched-tests: ${changed.length} files changed · ${tests.length} test files selected of ${jsFiles.filter((f) => f.endsWith('.test.js')).length} · ` +
    `${cmds.length} cargo command${cmds.length === 1 ? '' : 's'} · ${unread.length} changed file${unread.length === 1 ? '' : 's'} read by no test`);
  console.log('  This is the named check before the full one, not the full check: a test that sweeps a directory without naming a file is not selected.');

  if (!tests.length && !cmds.length) {
    console.log('touched-tests: no test reads any changed file, so this run checked nothing; it is not a pass. The full check is the only check here.');
    process.exit(3);
  }
  if (opts.list) process.exit(0);

  // One heavy run of this tree (heavy-run.js), except for 3 test files or fewer with no cargo, which need no lock.
  // A fixture tree (JS_SUITE_ROOT) is not a heavy run, as in js-suite.js.
  const runCargo = opts.cargo && cmds.length > 0;
  if (!process.env.JS_SUITE_ROOT && (tests.length > 3 || runCargo)) {
    const hr = require('./heavy-run.js');
    hr.hold({ cmd: 'touched-tests', tree: hr.resolveTree(ROOT) });
  }

  let red = false;
  if (tests.length) {
    const scratch = require('./scratch.js');
    const dir = scratch.mkdtemp('touched-tests-');
    const list = path.join(dir, 'selected.txt');
    fs.writeFileSync(list, tests.join('\n') + '\n');
    console.log(`\n== js-suite on the ${tests.length} selected test files`);
    // JS_SUITE_ROOT points js-suite at this tree; the lock above, not js-suite's, covers the run.
    const r = spawnSync(process.execPath, [path.join(__dirname, 'js-suite.js'), '--files-from', list],
      { cwd: ROOT, stdio: 'inherit', env: { ...process.env, JS_SUITE_ROOT: ROOT } });
    try { scratch.rm(dir); } catch (_) { /* a folder still held open: scratch's exit hook and the janitor try again */ }
    if (r.error) { process.stderr.write(`touched-tests: js-suite could not run: ${r.error.message}\n`); process.exit(2); }
    if (r.status !== 0) red = true;
    console.log(`touched-tests: js-suite exit ${r.status}`);
  }
  if (cmds.length && !runCargo) console.log('\ntouched-tests: --no-cargo, so the cargo commands above were printed and not run.');
  if (runCargo) {
    for (const c of cmds) {
      console.log(`\n== ${c.join(' ')}`);
      const r = spawnSync(c[0], c.slice(1), { cwd: path.join(ROOT, CRATE), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, windowsHide: true });
      if (r.error) { process.stderr.write(`touched-tests: cargo could not run: ${r.error.message}\n`); process.exit(2); }
      const results = `${r.stdout || ''}\n${r.stderr || ''}`.split('\n').filter((l) => /test result:/.test(l));
      results.forEach((l) => console.log('  ' + l.trim()));
      if (r.status !== 0) {
        red = true;
        console.log(`  cargo exit ${r.status}; the last lines:`);
        `${r.stdout || ''}\n${r.stderr || ''}`.trim().split('\n').slice(-15).forEach((l) => console.log('    ' + l));
      } else if (!results.length) {
        red = true;
        console.log('  cargo exit 0 but no `test result` line: nothing is known to have run.');
      }
    }
  }
  console.log(`\ntouched-tests: ${red ? 'RED' : 'green'} over ${tests.length} test files${runCargo ? ` and ${cmds.length} cargo command(s)` : ''}.`);
  process.exit(red ? 1 : 0);
}

main();
