// d679bound.js (pane B, D679b role 2): does a drag's base survive the bound of 8 through Even's steps, the drag's end and an Undo?
//   node d679bound.js <builder tree, 5602380>
// MEASUREMENT ONLY: adapter.js is compiled in memory with two lines added (a count of planOf calls, and the memo Map exposed as global.__PM), put in
// require's cache before anything loads it. Nothing on disk changes. A miss here costs time only (the plan is made afresh, and d679x.js checks it equal);
// this answers the librarian's question about the bound, not exactness.
'use strict';
const path = require('path');
const fs = require('fs');
const Module = require('module');
const os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const T = path.resolve(process.argv[2]);
const file = path.join(T, 'src/core/adapter.js');
let src = fs.readFileSync(file, 'utf8');
const a1 = 'function planOf(doc) {', a2 = 'const PLAN_MEMO = new Map()';
if (src.split(a1).length !== 2 || src.split(a2).length !== 2) throw new Error('anchor not found once');
src = src.replace(a1, `${a1} global.__PLANOF = (global.__PLANOF || 0) + 1;`).replace(a2, 'const PLAN_MEMO = (global.__PM = new Map())');
const m = new Module(file, null); m.filename = file; m.paths = Module._nodeModulePaths(path.dirname(file)); m._compile(src, file); m.loaded = true; require.cache[file] = m;

const F = require(path.join(T, 'test/even_fixtures.js'));
const say = (o) => console.log(JSON.stringify(o));
const n = () => global.__PLANOF || 0;
const inMemo = (d) => global.__PM.has(d);

(async () => {
  for (const [fx, start] of [['B-', 'T2b'], ['B-', 'U'], ['flat', 'T2b'], ['Bhold', 'T2b']]) for (const hold of ['left', 'centre']) {
    const sh = await F.shellOn(F.fixture(fx));
    if (start === 'T2b') for (const s of F.EIGHT) F.grab(sh, s, 16);
    const base = F.present(sh), run = F.runPieces(base);
    sh.selectPiece(run.from); sh.selectPiece(run.to, { extend: true });
    let c = n(); sh.beginSculpt({ tool: 'even', hold }); const b = sh.getState().brush;
    const row = { fx, start, hold, opened: !!(b && b.mode === 'even'), begin: { misses: n() - c, baseKept: inMemo(base) }, steps: [] };
    if (row.opened) {
      for (const v of [15, 15.5, 16, 15.5, 14, 14.5, 15, 16, 16.5, 16]) { c = n(); sh.sculptTo(v - b.value0); row.steps.push([n() - c, inMemo(base) ? 1 : 0, global.__PM.size]); }
      c = n(); sh.endSculpt(); const done = F.present(sh); row.end = { misses: n() - c, baseKept: inMemo(base), resultKept: inMemo(done) };
      c = n(); sh.undo(); row.undo = { backToBase: F.present(sh) === base, misses: n() - c };
      c = n(); sh.redo(); row.redo = { backToResult: F.present(sh) === done, misses: n() - c };
      c = n(); sh.undo(); row.undo2 = { misses: n() - c };
    }
    say(row);
  }
})().catch((e) => { console.error('FATAL', e && e.stack || e); process.exitCode = 1; });
