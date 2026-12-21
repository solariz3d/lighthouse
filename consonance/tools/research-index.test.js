// Every research file is named in exo_memory/research/INDEX.md, the index every seat scans before
// it designs or judges. A file the index does not name is research only its author can find.
//
// The rows read the real folder, never a fixture, so adding a research file without its index line
// goes red, and so does an index line whose file is gone.
//
//   node --test consonance/tools/research-index.test.js
'use strict';

const assert = require('assert');
const test = require('node:test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const DIR = path.join(ROOT, 'exo_memory', 'research');
const INDEX = path.join(DIR, 'INDEX.md');

const files = () => fs.readdirSync(DIR).filter((f) => f.endsWith('.md') && f !== 'INDEX.md');
const named = () => new Set([...fs.readFileSync(INDEX, 'utf8').matchAll(/^- `([^`]+\.md)`/gm)].map((m) => m[1]));

test('every research file has a line in the research index', () => {
  const index = named();
  const missing = files().filter((f) => !index.has(f));
  assert.deepStrictEqual(missing, [], `add a line to exo_memory/research/INDEX.md for: ${missing.join(', ')}`);
});

test('every index line names a research file that exists', () => {
  const onDisk = new Set(files());
  const stale = [...named()].filter((f) => !onDisk.has(f));
  assert.deepStrictEqual(stale, [], `INDEX.md names files not in exo_memory/research: ${stale.join(', ')}`);
});
