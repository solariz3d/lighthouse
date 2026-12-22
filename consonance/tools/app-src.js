'use strict';
// app-src.js: the app's own Rust source, as one text.
//
// The app's code is main.rs and the files split out of it by job. A test or a tool that reads "the app's source" to find a
// function, a string or a count must read all of them, or it passes by finding nothing once the code it looks for has
// moved to another file. So every such reader asks here, and the list of files is in this one place.
//
// THE JOIN IS CODE FIRST, TESTS LAST: each split-out file's code in the order of the list, then main.rs whole, then each
// split-out file's tests (what is below its tests line). A check that looks for `fn name(` takes the first match, and a
// test's own text holds that string: with every file's code ahead of every moved test, a test can live beside the code it
// tests and a search still finds the definition first. main.rs is last of the code: `fn main()` was the end of the one
// file, and a reader that slices "from fn main to the end" still gets main and the tests that follow it.
//
// Its Rust twin is `read_app_src` in main.rs. The two lists, and the two tests lines, are held equal by app-src.test.js.
const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, '..', 'src-tauri', 'src');

// The files, in the order they are joined. A file named here that is missing is an error, never skipped.
const APP_FILES = ['base.rs', 'intake.rs', 'record.rs', 'warm.rs', 'seats.rs', 'delivery.rs', 'main.rs'];

/** The files' paths under `srcDir` (default: this checkout's consonance/src-tauri/src). */
function appFiles(srcDir) {
  const dir = srcDir || SRC_DIR;
  return APP_FILES.map((f) => path.join(dir, f));
}

// The line in a split-out file that its tests are below.
const TESTS_BELOW = "// ---- tests: everything below this line is the tests of this file's code. A reader of the app's source joins it after all the code. ----";

/**
 * The app's source joined code first, tests last (see the head of this file): every file's code in list order, main.rs
 * whole, then every split-out file's tests. Each part ends in a newline. Line endings are as they are on disk.
 */
function readAppSrc(srcDir) {
  let code = '';
  let tests = '';
  for (const f of appFiles(srcDir)) {
    let s = fs.readFileSync(f, 'utf8');
    if (!s.endsWith('\n')) s += '\n';
    const m = path.basename(f) === 'main.rs' ? null : new RegExp('\\r?\\n' + TESTS_BELOW.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\r?\\n').exec(s);
    if (m) {
      code += s.slice(0, m.index + (m[0].startsWith('\r') ? 2 : 1));
      tests += s.slice(m.index + m[0].length);
    } else code += s;
  }
  return code + tests;
}

/**
 * The one file that holds `needle`, as { path, name, text }. For a tool that must open or change the file a piece of
 * code lives in. Throws when no file holds it, and when more than one does: a needle that cannot name one place is the
 * caller's to sharpen, never this function's to guess.
 */
function fileOf(needle, srcDir) {
  const hits = appFiles(srcDir)
    .map((p) => ({ path: p, name: path.basename(p), text: fs.readFileSync(p, 'utf8') }))
    .filter((f) => f.text.includes(needle));
  if (hits.length === 0) throw new Error(`app-src: no app source file holds ${JSON.stringify(needle)}`);
  if (hits.length > 1) {
    throw new Error(`app-src: ${hits.map((h) => h.name).join(', ')} all hold ${JSON.stringify(needle)}; the needle must name one place`);
  }
  return hits[0];
}

module.exports = { SRC_DIR, APP_FILES, TESTS_BELOW, appFiles, readAppSrc, fileOf };
