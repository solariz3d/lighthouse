// comments.js: item 4. For each mutant's patch text, where it sits in the source file it is planted in (test files only when it is
// planted in no other), whether the text covers any comment character: JS // and /* */ (strings, templates, regex literals kept), CSS
// /* */, HTML <!-- -->. Prints the count and every hit.
'use strict';
const fs = require('fs'), path = require('path');
const W = process.argv[2], MS = require(path.join(W, 'scripts/mutation-sets.cjs')), BS = String.fromCharCode(92);
function jsMask(s) { const m = new Uint8Array(s.length); let i = 0, prev = ''; const n = s.length;
  while (i < n) { const c = s[i], d = s[i + 1];
    if (c === '/' && d === '/') { while (i < n && s[i] !== '\n') m[i++] = 1; continue; }
    if (c === '/' && d === '*') { const j = s.indexOf('*/', i + 2), e = j < 0 ? n : j + 2; for (; i < e; i++) m[i] = 1; continue; }
    if (c === '"' || c === "'" || c === '`') { let j = i + 1; while (j < n && s[j] !== c) { if (s[j] === BS) j++; j++; } i = j + 1; prev = 'x'; continue; }
    if (c === '/' && !/[\w)\]$]/.test(prev)) { let j = i + 1, cls = false; while (j < n && s[j] !== '\n' && (s[j] !== '/' || cls)) { if (s[j] === BS) j++; else if (s[j] === '[') cls = true; else if (s[j] === ']') cls = false; j++; } i = j + 1; prev = 'x'; continue; }
    if (!/\s/.test(c)) prev = c; i++; }
  return m; }
function reMask(s, open, close) { const m = new Uint8Array(s.length); let i = 0; while ((i = s.indexOf(open, i)) >= 0) { const j = s.indexOf(close, i + open.length), e = j < 0 ? s.length : j + close.length; for (let k = i; k < e; k++) m[k] = 1; i = e; } return m; }
const maskOf = (f, s) => (/\.c?js$/.test(f) ? jsMask(s) : /\.css$/.test(f) ? reMask(s, '/*', '*/') : /\.html$/.test(f) ? reMask(s, '<!--', '-->') : new Uint8Array(s.length));
let n = 0, hits = [], skipped = [];
for (const h of MS.harnesses(W)) { const r = MS.readHarness(W, h);
  for (const m of r.byMutant) { n++;
    const src = m.files.filter((f) => !/\.test\.js$/.test(f)), fl = src.length ? src : m.files;
    let hit = null;
    for (const f of fl) { const s = fs.readFileSync(path.join(W, f), 'utf8').replace(/\r\n/g, '\n'), mask = maskOf(f, s), t = m.text.replace(/\r\n/g, '\n');
      for (let at = s.indexOf(t); at >= 0; at = s.indexOf(t, at + 1)) { let c = 0; for (let k = at; k < at + t.length; k++) c += mask[k];
        if (c) { hit = { f, chars: c, of: t.length, whole: c === t.length, line: s.slice(0, at).split('\n').length }; break; } }
      if (hit) break; }
    if (hit) hits.push(`${h} ${m.id}: ${hit.f}:${hit.line} ${hit.chars} of ${hit.of} characters in a comment${hit.whole ? ' (the whole text)' : ''} | ${JSON.stringify(m.text).slice(0, 140)}`);
  } }
console.log(`patch texts read ${n}; covering comment text ${hits.length}`);
const byH = {}; for (const x of hits) { const h = x.split(' ')[0]; byH[h] = (byH[h] || 0) + 1; } console.log('by harness: ' + JSON.stringify(byH));
hits.forEach((x) => console.log('  ' + x));
