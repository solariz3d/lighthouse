// sets2.js <commit>: pane C, L287 step 1, the map by ANCHOR. For every mutation harness (test/ or app/test/ *mutation.test.js) at <commit>:
//  - its anchors: every string literal in its code (comments stripped) of 12+ characters that occurs, CRLF folded, in 1 to 3 other files of the tree
//    (.js .cjs .html .css .json under src/ app/ tools/ scripts/ test/; a literal in more than 3 files is a common phrase and is dropped). A mutant's `from`
//    string is such a literal, so the files holding them are the files it can mutate.
//  - its inner tests: *.test.js files its literals name (as written, `<x>.test.js`, or under its folder, test/, app/test/).
//  - the closure: the static require closure (require('./…') and literal paths that resolve) of the harness, its inner tests and its anchored files.
// Writes sets2_<commit>.json; prints one line a harness.
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), G = 'C:/Users/zackn/Downloads/t180-track-builder', C = process.argv[2] || 'ccd7791';
const BS = String.fromCharCode(92);
const all = execFileSync('git', ['-C', G, 'ls-tree', '-r', '--name-only', C], { encoding: 'utf8', maxBuffer: 1 << 26 }).trim().split('\n'), ALL = new Set(all);
const text = new Map(); const show = (f) => { if (!text.has(f)) text.set(f, execFileSync('git', ['-C', G, 'show', `${C}:${f}`], { encoding: 'utf8', maxBuffer: 1 << 27 }).replace(/\r\n/g, '\n')); return text.get(f); };
const scan = all.filter((f) => /^(src|app|tools|scripts|test)\//.test(f) && /\.(c?js|mjs|html|css|json)$/.test(f) && !/fixtures\//.test(f));
for (const f of scan) show(f);
function lits(s) { const out = []; let i = 0, prev = ''; const n = s.length;
  while (i < n) { const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < n && s[i] !== '\n') i++; continue; }
    if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2); i = j < 0 ? n : j + 2; continue; }
    if (c === '"' || c === "'" || c === '`') { let j = i + 1, raw = ''; while (j < n && s[j] !== c) { if (s[j] === BS) { const e = s[j + 1]; raw += e === 'n' ? '\n' : e === 't' ? '\t' : e; j += 2; continue; } raw += s[j]; j++; } out.push({ raw, tpl: c === '`' }); i = j + 1; prev = 'x'; continue; }
    if (c === '/' && !/[\w)\]$]/.test(prev)) { let j = i + 1, cls = false; while (j < n && (s[j] !== '/' || cls)) { if (s[j] === BS) j++; else if (s[j] === '[') cls = true; else if (s[j] === ']') cls = false; j++; } i = j + 1; prev = 'x'; continue; }
    if (!/\s/.test(c)) prev = c; i++; }
  return out; }
function resolveTest(l, h) { const t = l.trim(); const dir = path.posix.dirname(h); if (/\s/.test(t) || t.length > 120) return null;
  for (const c of [t, `${dir}/${t}`, `test/${t}`, `app/test/${t}`, `${dir}/${t}.test.js`, `test/${t}.test.js`, `app/test/${t}.test.js`]) if (/\.test\.js$/.test(c) && ALL.has(c)) return c; return null; }
function reqs(f) { const s = show(f), out = new Set(), dir = path.posix.dirname(f);
  for (const m of s.matchAll(/require\(\s*['"]([^'"]+)['"]\s*\)/g)) { const t = m[1]; if (!t.startsWith('.')) continue; const p = path.posix.normalize(path.posix.join(dir, t)); for (const c of [p, p + '.js', p + '/index.js', p + '.cjs', p + '.json']) if (ALL.has(c)) { out.add(c); break; } }
  for (const { raw } of lits(s)) { const t = raw.trim(); if (/\s/.test(t) || !/\.(c?js|mjs|json|html|css)$/.test(t)) continue; const cands = t.startsWith('.') ? [path.posix.normalize(path.posix.join(dir, t))] : [t, `app/${t}`, `src/${t}`, `${dir}/${t}`]; for (const c of cands) if (ALL.has(c)) { out.add(c); break; } }
  return out; }
function closure(start) { const seen = new Set(start), q = [...start]; while (q.length) { const f = q.pop(); if (!/\.(c?js|mjs)$/.test(f) || !ALL.has(f)) continue; for (const r of reqs(f)) if (!seen.has(r)) { seen.add(r); q.push(r); } } return seen; }
const H = all.filter((f) => /^(test|app\/test)\/[^/]*mutation\.test\.js$/.test(f)).sort(), out = [];
for (const h of H) {
  const L = lits(show(h)); const anchored = new Map(), inner = new Set(); let used = 0, dropped = 0;
  for (const { raw, tpl } of L) {
    const t = resolveTest(raw, h); if (t) inner.add(t);
    if (raw.length < 12 || (tpl && raw.includes('${'))) continue;
    const hits = scan.filter((f) => f !== h && text.get(f).includes(raw)); if (!hits.length) continue; if (hits.length > 3) { dropped++; continue; }
    used++; for (const f of hits) anchored.set(f, (anchored.get(f) || 0) + 1);
  }
  // an anchor that only occurs in the harness's own inner test files is the test's text (a test-file mutant, or a title): kept, marked as a test file
  const src = [...anchored.keys()].filter((f) => !/^(test|app\/test)\//.test(f)).sort(), testsAnch = [...anchored.keys()].filter((f) => /^(test|app\/test)\//.test(f)).sort();
  const clo = closure([h, ...inner, ...src]);
  out.push({ harness: h, anchoredSource: src.map((f) => [f, anchored.get(f)]), anchoredTests: testsAnch.map((f) => [f, anchored.get(f)]), inner: [...inner].sort(), anchorsUsed: used, anchorsDropped: dropped, closure: [...clo].sort() });
}
fs.writeFileSync(`sets2_${C}.json`, JSON.stringify(out, null, 1));
for (const s of out) console.log(`${s.harness} | src ${s.anchoredSource.map(([f, n]) => `${f}(${n})`).join(' ')} | inner ${s.inner.map((f) => path.posix.basename(f)).join(' ')} | anchored tests ${s.anchoredTests.map(([f, n]) => `${path.posix.basename(f)}(${n})`).join(' ')} | anchors ${s.anchorsUsed} (dropped ${s.anchorsDropped}) | closure ${s.closure.length}`);
