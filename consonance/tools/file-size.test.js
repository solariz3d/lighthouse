#!/usr/bin/env node
// file-size.test.js - a code file over 3,000 lines does not grow, and no other file crosses 3,000 (D761).
//
// WHY. A file this long is read by section, and what is out of sight in it gets written a second time. This does not ask anyone to split
// one; it stops the long ones getting longer without somebody deciding so.
//
// WHEN IT FAILS: move the new code to a file of its own, or raise the number in LIMITS by hand and say why beside it. A file that has
// shrunk under its number passes; lower the number when you see it.
'use strict';
const { test } = require('node:test'), assert = require('node:assert'), { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');

const ROOT = path.join(__dirname, '..', '..');
const LONG = 3000;
/** Each file that may be over LONG: [the most lines it may have, why that number]. */
const LIMITS = {
  'consonance/src-tauri/src/delivery.rs': [11362, '46 more on 2026-12-24: a pane with nothing waiting gets only the watch on its input box, instead of the whole round'],
  'consonance/src-tauri/src/intake.rs': [9232, 'its size when the numbers began, 2026-12-22'],
  'consonance/src-tauri/src/mcp.rs': [7931, 'its size when the numbers began, 2026-12-22'],
  'consonance/src-tauri/src/seats.rs': [5665, '27 more on 2026-12-24: the lap ledger is parsed again only when it has changed, in the watch that reads it; a key he types is noted (unsent.rs); and a settled screen is read once'],
  'consonance/src-tauri/src/graph.rs': [4616, 'its size when the numbers began, 2026-12-22'],
  'consonance/src-tauri/src/cochlea.rs': [4061, 'its size when the numbers began, 2026-12-22'],
  'consonance/src-tauri/src/main.rs': [4030, '29 more on 2026-12-24: the bottom line counts on one thread and seldom, beside the thread that sends it'],
  'consonance/src-tauri/src/warm.rs': [3602, 'its size when the numbers began, 2026-12-22'],
  'consonance/src-tauri/src/base.rs': [3539, 'its size when the numbers began, 2026-12-22'],
  'consonance/src-tauri/src/record.rs': [3280, 'its size when the numbers began, 2026-12-22'],
  'consonance/tools/gen-consumer.js': [3096, 'its size when the numbers began, 2026-12-22'],
};

/** Lines as `wc -l` counts them. */
const linesOf = (text) => text.split('\n').length - 1;
/** What is wrong with these sizes ({ file: lines }), one sentence a file. */
function tooLong(sizes, limits) {
  const out = [];
  for (const [file, n] of Object.entries(sizes)) {
    const most = Object.hasOwn(limits, file) ? limits[file][0] : LONG;
    if (n > most) out.push(`${file}: ${n} lines, ${n - most} over its ${most}. Move the new code out, or raise the number in file-size.test.js and say why.`);
  }
  return out;
}

test('no code file is longer than its number', () => {
  const files = execFileSync('git', ['-C', ROOT, 'ls-files', '-z', '--', 'consonance', 'dev'], { encoding: 'utf8' }).split('\0').filter((f) => /\.(rs|js|mjs|cjs|ps1)$/.test(f) && fs.existsSync(path.join(ROOT, f)));
  assert.ok(files.length > 200, `only ${files.length} code files found, so nothing was measured`);
  const sizes = Object.fromEntries(files.map((f) => [f, linesOf(fs.readFileSync(path.join(ROOT, f), 'utf8'))]));
  assert.deepStrictEqual(tooLong(sizes, LIMITS), []);
  assert.deepStrictEqual(Object.keys(LIMITS).filter((f) => !(f in sizes)), [], 'a number for a file that is gone: take the row out');
});

test('a long file that grows by one line is named, and one at its number is not', () => {
  const limits = { 'a.rs': [4000, 'as it was'] };
  assert.deepStrictEqual(tooLong({ 'a.rs': 4000, 'b.rs': 3000 }, limits), []);
  assert.match(tooLong({ 'a.rs': 4001 }, limits)[0], /^a\.rs: 4001 lines, 1 over its 4000/);
});

test('a file with no number is named when it passes 3,000 lines', () => {
  assert.match(tooLong({ 'b.rs': 3001 }, {})[0], /^b\.rs: 3001 lines, 1 over its 3000/);
});

test('every number has its reason beside it', () => {
  for (const [file, row] of Object.entries(LIMITS)) assert.ok(row.length === 2 && row[0] > LONG && row[1].trim(), file);
});
