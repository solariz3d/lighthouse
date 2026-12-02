// b_grep.js (pane B, L275 Q4 read, C3): the chair's greps over a commit's scope folders, each hit classed COMMENT or CODE by where the match
// starts: inside a comment range or not. JS comment ranges come from node's bundled acorn (onComment; parse as module then script); .rs, .css
// and .html from a plain scan (// and nested /* */ outside strings for .rs; /* */ for .css; <!-- --> and the script/style bodies for .html).
// Read from git objects:  node --expose-internals b_grep.js <repo> <sha> <out.json>
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [repo, sha, out] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const SCOPE = ['src', 'app', 'test', 'scripts', 'src-tauri/src'];
const PATTERNS = {
  'the user': /the user/gi, 'his ': /\bhis /gi, keeper: /keeper/gi, 'L2 (any)': /L2/g, 'L2nn id': /\bL2\d\d\b/g, 'D6 (any)': /D6/g, 'D6nn id': /\bD6\d\d\b/g,
  exo_memory: /exo_memory/gi, handback: /handback/gi, 'loop/': /\bloop\//g, 'briefs/': /\bbriefs\//g, 'Consonance path': /Consonance[\\/]/g, lighthouse: /lighthouse/gi,
};
const files = git('ls-tree', '-r', '--name-only', sha, '--', ...SCOPE).split('\n').filter((f) => /\.(js|cjs|mjs|rs|css|html)$/.test(f));
function jsRanges(src) {
  for (const sourceType of ['module', 'script']) {
    const c = [];
    try { acorn.parse(src, { ecmaVersion: 'latest', sourceType, allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowImportExportEverywhere: true, onComment: c }); return c.map((x) => [x.start, x.end]); } catch (e) { /* next */ }
  }
  return null;
}
function rsRanges(s) {
  const r = []; let i = 0;
  while (i < s.length) {
    if (s[i] === '/' && s[i + 1] === '/') { const a = i; while (i < s.length && s[i] !== '\n') i++; r.push([a, i]); continue; }
    if (s[i] === '/' && s[i + 1] === '*') { const a = i; let d = 1; i += 2; while (i < s.length && d) { if (s[i] === '/' && s[i + 1] === '*') { d++; i += 2; } else if (s[i] === '*' && s[i + 1] === '/') { d--; i += 2; } else i++; } r.push([a, i]); continue; }
    if (s[i] === '"') { i++; while (i < s.length && s[i] !== '"') i += s[i] === '\\' ? 2 : 1; i++; continue; }
    i++;
  }
  return r;
}
const cssRanges = (s) => [...s.matchAll(/\/\*[\s\S]*?\*\//g)].map((m) => [m.index, m.index + m[0].length]);
function htmlRanges(s) {
  const r = [...s.matchAll(/<!--[\s\S]*?-->/g)].map((m) => [m.index, m.index + m[0].length]);
  for (const m of s.matchAll(/(<script\b[^>]*>)([\s\S]*?)<\/script>/gi)) { const off = m.index + m[1].length, jr = jsRanges(m[2]); if (jr) for (const [a, b] of jr) r.push([off + a, off + b]); }
  for (const m of s.matchAll(/(<style\b[^>]*>)([\s\S]*?)<\/style>/gi)) { const off = m.index + m[1].length; for (const [a, b] of cssRanges(m[2])) r.push([off + a, off + b]); }
  return r;
}
const res = { sha, files: files.length, unparsed: [], counts: {}, hits: [] };
for (const f of files) {
  const s = git('show', `${sha}:${f}`).replace(/\r\n/g, '\n'), ext = f.split('.').pop();
  const rg = /^(js|cjs|mjs)$/.test(ext) ? jsRanges(s) : ext === 'rs' ? rsRanges(s) : ext === 'css' ? cssRanges(s) : htmlRanges(s);
  if (!rg) { res.unparsed.push(f); continue; }
  const inC = (p) => rg.some(([a, b]) => p >= a && p < b);
  const lineStarts = [0]; for (let i = 0; i < s.length; i++) if (s[i] === '\n') lineStarts.push(i + 1);
  const lineOf = (p) => { let lo = 0, hi = lineStarts.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (lineStarts[m] <= p) lo = m; else hi = m - 1; } return lo; };
  for (const [name, re] of Object.entries(PATTERNS)) {
    re.lastIndex = 0; let m;
    while ((m = re.exec(s))) {
      const cls = inC(m.index) ? 'comment' : 'code', ln = lineOf(m.index);
      res.counts[name] = res.counts[name] || { comment: 0, code: 0 }; res.counts[name][cls]++;
      if (cls === 'comment') res.hits.push({ p: name, f, line: ln + 1, text: s.slice(lineStarts[ln], (lineStarts[ln + 1] || s.length + 1) - 1).trim().slice(0, 260) });
    }
  }
}
fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify({ sha, files: res.files, unparsed: res.unparsed, counts: res.counts, commentHits: res.hits.length }, null, 1));
