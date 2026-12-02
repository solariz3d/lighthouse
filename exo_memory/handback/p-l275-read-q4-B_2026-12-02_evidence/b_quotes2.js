// b_quotes2.js (pane B, L275 Q4 read, C4, a net wider than O's): at <base>, every comment (node's bundled acorn; .js/.cjs only) whose text carries an
// attribution word (the user, the keeper, his, he, him, asked, said, wrote, his word, the designer) gives every quoted run in it ("..." or “...”, 6 to 200
// characters). Each run is then looked up at <new>: how many times it sits in a COMMENT, and how many in CODE (anywhere in scope, any file type, by text).
// A run still in a comment at <new> and in no code is a quote the app does not say itself.  node --expose-internals b_quotes2.js <repo> <base> <new> <out.json>
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [repo, base, neu, out] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const SCOPE = ['src', 'app', 'test', 'scripts', 'src-tauri/src'];
const ATTR = /\bthe user\b|\bkeeper\b|\bhis\b|\bhe\b|\bhim\b|\basked\b|\bsaid\b|\bwrote\b|\bthe designer\b/i;
const comments = (s) => { for (const sourceType of ['module', 'script']) { const c = []; try { acorn.parse(s, { ecmaVersion: 'latest', sourceType, allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowImportExportEverywhere: true, onComment: c }); return c; } catch (e) { /* */ } } return null; };
const jsFiles = (sha) => git('ls-tree', '-r', '--name-only', sha, '--', ...SCOPE).split('\n').filter((f) => /\.(js|cjs)$/.test(f));
// 1. the runs at base
const runs = new Map();
for (const f of jsFiles(base)) {
  const s = git('show', `${base}:${f}`).replace(/\r\n/g, '\n'), cs = comments(s); if (!cs) continue;
  for (const c of cs) {
    const t = c.value.replace(/\n\s*(\/\/|\*)\s?/g, ' '); if (!ATTR.test(t)) continue;   // a block's continued lines joined
    for (const m of t.matchAll(/"([^"\n]{6,200})"|“([^”\n]{6,200})”/g)) { const q = (m[1] || m[2]).trim(); if (q.length < 6) continue; if (!runs.has(q)) runs.set(q, []); runs.get(q).push(f); }
  }
}
// 2. where each sits at <new>: comment text of every js file, and all text of every file (for code)
const newComment = [], newAll = [];
for (const f of git('ls-tree', '-r', '--name-only', neu, '--', ...SCOPE).split('\n').filter((x) => /\.(js|cjs|rs|css|html)$/.test(x))) {
  const s = git('show', `${neu}:${f}`).replace(/\r\n/g, '\n'), cs = /\.(js|cjs)$/.test(f) ? comments(s) : null;
  if (cs) { let code = '', i = 0; for (const c of cs) { code += s.slice(i, c.start) + ' '; i = c.end; newComment.push({ f, t: c.value.replace(/\n\s*(\/\/|\*)\s?/g, ' ') }); } code += s.slice(i); newAll.push({ f, code }); }
  else newAll.push({ f, code: s, rough: true });
}
const rows = [];
for (const [q, from] of runs) {
  const inComment = newComment.filter((c) => c.t.includes(q)).map((c) => c.f), inCode = newAll.filter((x) => x.code.includes(q)).map((x) => x.f + (x.rough ? ' (whole file)' : ''));
  if (inComment.length && !inCode.length) rows.push({ q, inComment: [...new Set(inComment)], baseFiles: [...new Set(from)] });
}
fs.writeFileSync(out, JSON.stringify({ base, new: neu, attributedRuns: runs.size, stillInCommentsNotInCode: rows.length, rows }, null, 1));
console.log(JSON.stringify({ attributedRuns: runs.size, stillInCommentsNotInCode: rows.length }));
for (const r of rows) console.log(`${JSON.stringify(r.q)}  <- now in ${r.inComment.join(', ')}`);
