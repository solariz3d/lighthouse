// quotes.js <changelog> <builder repo> <sha> <out.json>: pane C, L274 reader. Every double-quoted string in the changelog (straight "…" and curly “…”),
// looked up as a fixed string in app/ and src/ at <sha> (git grep -F). For each: found or not, and whether every hit's line reads as a comment
// (the hit after //, or a line starting with * or /*, or inside an HTML comment). A quote found only in comments may be his words quoted in code
// (A section 5), so it is not taken as app text without reading it.
'use strict';
const fs = require('fs'), { spawnSync } = require('child_process');
const [F, REPO, SHA, OUT] = process.argv.slice(2);
const lines = fs.readFileSync(F, 'utf8').replace(/\r/g, '').split('\n');
const qs = [];
lines.forEach((l, i) => { for (const m of l.matchAll(/"([^"\n]{2,300}?)"|“([^”\n]{2,300}?)”/g)) qs.push({ line: i + 1, q: m[1] || m[2] }); });
const isComment = (hitLine, q) => {
  const at = hitLine.indexOf(q), before = at < 0 ? hitLine : hitLine.slice(0, at), t = hitLine.trim();
  return /\/\//.test(before) || /^(\*|\/\*)/.test(t) || /<!--/.test(before) || /^#/.test(t);
};
const cache = new Map();
const look = (q) => {
  if (cache.has(q)) return cache.get(q);
  // the quote may hold a ${} template part or an ellipsis; search the longest plain run of it as well
  const runs = q.split(/…|\.\.\.|\$\{[^}]*\}|<[^>]*>/).map((s) => s.trim()).filter((s) => s.length >= 4).sort((a, b) => b.length - a.length);
  const keys = [q, ...(runs[0] && runs[0] !== q ? [runs[0]] : [])];
  let res = { found: false, key: null, hits: 0, codeHits: 0, first: null };
  for (const k of keys) {
    const r = spawnSync('git', ['-C', REPO, 'grep', '-n', '-F', '-e', k, SHA, '--', 'app', 'src'], { encoding: 'utf8', maxBuffer: 1 << 26 });
    const hs = (r.stdout || '').split('\n').filter(Boolean);
    if (!hs.length) continue;
    const code = hs.filter((h) => !isComment(h.split(':').slice(3).join(':'), k));
    res = { found: true, key: k, hits: hs.length, codeHits: code.length, first: (code[0] || hs[0]).replace(SHA + ':', '').slice(0, 160) };
    break;
  }
  cache.set(q, res); return res;
};
const out = qs.map((x) => ({ ...x, ...look(x.q) }));
fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
const nf = out.filter((x) => !x.found), oc = out.filter((x) => x.found && x.codeHits === 0);
console.log(`quotes ${out.length} on ${new Set(out.map((x) => x.line)).size} lines; found in app/src code ${out.filter((x) => x.codeHits > 0).length}; found only in comments ${oc.length}; not found ${nf.length}`);
console.log('\n-- found ONLY in comments (read each):');
for (const x of oc) console.log(`  :${x.line} "${x.q.slice(0, 110)}"  <- ${x.first}`);
console.log('\n-- not found in app/ or src/ (read each):');
for (const x of nf) console.log(`  :${x.line} "${x.q.slice(0, 140)}"`);
