// o_anchors_water.js (scratch): test/core_water_mutation.test.js's third shape, MUTANTS = [[name, from, to], ...] on water.js
// (its SRC): each `from` counted in that file at each rev given.  usage: node --expose-internals o_anchors_water.js <repo> <rev>...
'use strict';
const { execFileSync } = require('child_process');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [repo, ...revs] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const h = git('show', `${revs[0]}:test/core_water_mutation.test.js`), ast = acorn.parse(h, { ecmaVersion: 'latest', sourceType: 'script' });
const srcDecl = /const SRC = ([^;]+);/.exec(h)[1];
const target = git('ls-tree', '-r', '--name-only', revs[0], '--', 'src').split('\n').find((f) => f.endsWith('/water.js'));
let arr = null; (function walk(n) { if (!n || typeof n.type !== 'string') return; if (n.type === 'VariableDeclarator' && n.id.name === 'MUTANTS') arr = n.init; for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v.type === 'string') walk(v); } })(ast);
const val = (n) => (n.type === 'Literal' ? n.value : n.type === 'TemplateLiteral' && !n.expressions.length ? n.quasis[0].value.cooked : undefined);
const rows = arr.elements.map((e) => ({ name: val(e.elements[0]), from: val(e.elements[1]) }));
const out = { SRC: srcDecl, target, mutants: rows.length, notExactlyOnce: [] };
for (const r of rows) for (const rv of revs) { const n = r.from === undefined ? 'dynamic' : git('show', `${rv}:${target}`).split(r.from).length - 1; if (n !== 1) out.notExactlyOnce.push({ name: r.name, rev: rv, n }); }
console.log(JSON.stringify(out, null, 1));
