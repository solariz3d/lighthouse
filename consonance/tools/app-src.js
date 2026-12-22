'use strict';
// app-src.js: the app's own Rust source, as one text.
//
// The app's code is main.rs and the files split out of it by job. A test or a tool that reads "the app's source" to find a
// function, a string or a count must read all of them, or it passes by finding nothing once the code it looks for has
// moved to another file. So every such reader asks here, and the list of files is in this one place.
//
// THE ORDER IS FIXED, and main.rs is last: `fn main()` was the end of the one file, and a reader that slices "from fn main
// to the end" still gets main and what follows it, not six files of other code.
//
// Its Rust twin is `app_src` in main.rs. The two lists are held equal by app-src.test.js.
const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, '..', 'src-tauri', 'src');

// The files, in the order they are joined. A file named here that is missing is an error, never skipped.
const APP_FILES = ['main.rs'];

/** The files' paths under `srcDir` (default: this checkout's consonance/src-tauri/src). */
function appFiles(srcDir) {
  const dir = srcDir || SRC_DIR;
  return APP_FILES.map((f) => path.join(dir, f));
}

/** Every file's text joined in order, each ending in a newline. Line endings are as they are on disk. */
function readAppSrc(srcDir) {
  return appFiles(srcDir)
    .map((f) => {
      const s = fs.readFileSync(f, 'utf8');
      return s.endsWith('\n') ? s : s + '\n';
    })
    .join('');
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

module.exports = { SRC_DIR, APP_FILES, appFiles, readAppSrc, fileOf };
