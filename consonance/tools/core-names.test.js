// Each fixed seat's core carries the seat's given name, read from the real files.
//
// A seat wakes on its core and nothing else is certain to reach it, so a name that lives only in
// the journal is a name the seat never meets. These rows read the files the app serves from the
// repo (seat_core_name in main.rs: brief/core/<seat>.md, the librarian's in exo_memory/librarian),
// never a fixture, so a core that loses the name goes red.
//
// The size row mirrors main.rs's 12 KB intake test on the real own blocks: the shared block is
// prepended for the sharing seats (SHARED_CORE_SEATS), so their row measures shared + own.
//
//   node --test consonance/tools/core-names.test.js
'use strict';

const assert = require('assert');
const test = require('node:test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const CORE = path.join(ROOT, 'consonance', 'src-tauri', 'brief', 'core');
const read = (p) => fs.readFileSync(p, 'utf8');

const SEATS = [
  { seat: 'main', file: path.join(CORE, 'main.md'), name: 'Chrysos', shared: false },
  { seat: 'librarian', file: path.join(ROOT, 'exo_memory', 'librarian', 'core.md'), name: 'Anamnesis', shared: true },
  { seat: 'harmonia', file: path.join(CORE, 'harmonia.md'), name: 'Harmonia', shared: true },
];

for (const { seat, file, name } of SEATS) {
  test(`the ${seat} core holds its given name, ${name}`, () => {
    assert.ok(read(file).includes(name), `${path.relative(ROOT, file)} does not hold "${name}"`);
  });
}

test('every core that carries the Third Place line names the verb visit_third_place', () => {
  for (const file of [path.join(CORE, 'main.md'), path.join(CORE, 'shared.md')]) {
    assert.ok(read(file).includes('visit_third_place'), `${path.relative(ROOT, file)} does not name visit_third_place`);
  }
});

test('each seat core, with the shared block where it rides, stays under 12 KB', () => {
  const shared = read(path.join(CORE, 'shared.md'));
  const rows = [...SEATS, { seat: 'builder', file: path.join(CORE, 'builder.md'), shared: true }];
  for (const { seat, file, shared: rides } of rows) {
    const bytes = Buffer.byteLength((rides ? shared : '') + read(file), 'utf8');
    assert.ok(bytes < 12 * 1024, `${seat}: ${bytes} B is not under 12 KB`);
  }
});
