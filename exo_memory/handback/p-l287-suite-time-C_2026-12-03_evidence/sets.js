// sets.js <commit>: pane C, L287 step 1. For every mutation harness (a test file named *mutation.test.js) at <commit>: from its code with comments stripped
// (my tokenizer, r0443c/strip.js's), every string literal that names a file in the tree (as written, or under app/, src/, the harness's own folder): the
// SOURCE files it can mutate (non-test files named in its code), the INNER TEST files it runs (*.test.js), its fixtures; then the static require closure of the
// inner tests and the mutated files (require('./..') and literal paths that resolve), the files whose change can alter an inner run. Writes sets_<commit>.json.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), G = 'C:/Users/zackn/Downloads/t180-track-builder', C = process.argv[2] || 'ccd7791';
const BS = String.fromCharCode(92);
const all = new Set(execFileSync('git', ['-C', G, 'ls-tree', '-r', '--name-only', C], { encoding: 'utf8', maxBuffer: 1 << 26 }).trim().split('\n'));
const cache = new Map(), show = (f) => { if (!cache.has(f)) cache.set(f, execFileSync('git', ['-C', G, 'show', `${C}:${f}`], { encoding: 'utf8', maxBuffer: 1 << 27 })); return cache.get(f); };
function stripc(s) { let o = '', i = 0, prev = ''; const n = s.length; const lits = [];
  while (i < n) { const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < n && s[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === '"' || c === "'" || c === '`') { let j = i + 1; while (j < n && s[j] !== c) { if (s[j] === BS) j++; j++; } lits.push(s.slice(i + 1, j)); o += s.slice(i, j + 1); i = j + 1; prev = 'x'; continue; }
    if (c === '/' && !/[\w)\]$]/.test(prev)) { let j = i + 1, cls = false; while (j < n && (s[j] !== '/' || cls)) { if (s[j] === BS) j++; else if (s[j] === '[') cls = true; else if (s[j] === ']') cls = false; j++; } o += s.slice(i, j + 1); i = j + 1; prev = 'x'; continue; }
    o += c; if (!/\s/.test(c)) prev = c; i++; }
  return { code: o, lits }; }
// a literal names a file: as written, or relative to app/, src/, test/, app/test/, the harness's folder; also './x' and '../x' from the file's folder
function resolve(lit, from) {
  const t = lit.trim(); if (!/\.(c?js|mjs|json|html|css|t180track|core2\.json|kn5|ini|png|lua)$/.test(t) || t.length > 200 || /\s/.test(t)) return [];
  const dir = path.posix.dirname(from), out = [];
  const cands = t.startsWith('.') ? [path.posix.normalize(path.posix.join(dir, t))] : [t, `app/${t}`, `src/${t}`, `test/${t}`, `app/test/${t}`, `${dir}/${t}`, `test/fixtures/${t}`, `app/test/fixtures/${t}`];
  for (const c of cands) if (all.has(c)) { out.push(c); break; }
  return out;
}
function reqs(f) { const s = show(f), out = new Set(), dir = path.posix.dirname(f);
  for (const m of s.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)) { const t = m[1]; if (!t.startsWith('.')) continue; let p = path.posix.normalize(path.posix.join(dir, t)); for (const c of [p, p + '.js', p + '/index.js', p + '.cjs', p + '.json']) if (all.has(c)) { out.add(c); break; } }
  for (const l of stripc(s).lits) for (const r of resolve(l, f)) if (/\.(c?js|mjs|json|html|css)$/.test(r)) out.add(r);
  return out; }
function closure(start) { const seen = new Set(start), q = [...start]; while (q.length) { const f = q.pop(); if (!/\.(c?js|mjs)$/.test(f)) continue; for (const r of reqs(f)) if (!seen.has(r)) { seen.add(r); q.push(r); } } return seen; }
const H = [...all].filter((f) => /^(test|app\/test)\/[^/]+mutation\.test\.js$/.test(f)).sort();
const out = [];
for (const h of H) {
  const { lits } = stripc(show(h)); const named = new Set(); for (const l of lits) for (const r of resolve(l, h)) if (r !== h) named.add(r);
  const inner = [...named].filter((f) => /\.test\.js$/.test(f)), helpers = [...named].filter((f) => /^(test|app\/test)\//.test(f) && !/\.test\.js$/.test(f) && !/fixtures\//.test(f));
  const fixtures = [...named].filter((f) => /fixtures\//.test(f)), source = [...named].filter((f) => !/^(test|app\/test)\//.test(f));
  const direct = new Set([h, ...named]), clo = closure([h, ...inner, ...source, ...helpers]);
  out.push({ harness: h, source: source.sort(), inner: inner.sort(), helpers: helpers.sort(), fixtures: fixtures.sort(), direct: [...direct].sort(), closure: [...clo].sort() });
}
fs.writeFileSync(`sets_${C}.json`, JSON.stringify(out, null, 1));
for (const s of out) console.log(`${s.harness}: source ${s.source.length} [${s.source.join(', ')}]; inner ${s.inner.length} [${s.inner.map((f) => path.posix.basename(f)).join(', ')}]; fixtures ${s.fixtures.length}; closure ${s.closure.length}`);
