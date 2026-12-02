// b_quotes.js (pane B, L275 Q4 read, C4): every distinct phrase in O's quotes_left.txt (quotes the base attributed to him that still sit in a comment),
// looked up at <new>: where it sits in a COMMENT and where in CODE (a string, a name: classed by node's bundled acorn's comment ranges), and at <base>
// the lines that carry it with an attribution word (the user, the keeper, his, he, him) on the same line. A phrase with no CODE occurrence is not the
// app's own text, so a comment quoting it is quoting the base's attributed words.  node --expose-internals b_quotes.js <repo> <base> <new> <quotes_left.txt> <out.json>
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [repo, base, neu, ql, out] = process.argv.slice(2);
const git = (...a) => { try { return execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }); } catch (e) { return e.status === 1 ? '' : (() => { throw e; })(); } };
const phrases = [...new Set(fs.readFileSync(ql, 'utf8').split('\n').slice(1).map((l) => l.split(' | ').slice(1).join(' | ').trim()).filter((p) => p.length >= 4))];
const ranges = new Map();
function commentRanges(f, s) {
  if (ranges.has(f)) return ranges.get(f);
  let r = null;
  if (/\.(js|cjs|mjs)$/.test(f)) for (const sourceType of ['module', 'script']) { const c = []; try { acorn.parse(s, { ecmaVersion: 'latest', sourceType, allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowImportExportEverywhere: true, onComment: c }); r = c.map((x) => [x.start, x.end]); break; } catch (e) { /* */ } }
  if (!r) r = [...s.matchAll(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g)].map((m) => [m.index, m.index + m[0].length]);   // rough, for .rs/.css/.html
  ranges.set(f, r); return r;
}
const texts = new Map(), textOf = (sha, f) => { const k = sha + ':' + f; if (!texts.has(k)) texts.set(k, git('show', k).replace(/\r\n/g, '\n')); return texts.get(k); };
const rows = [];
for (const p of phrases) {
  const files = git('grep', '-l', '-F', p, neu, '--', 'src', 'app', 'test', 'scripts', 'src-tauri/src').split('\n').filter(Boolean).map((l) => l.slice(neu.length + 1));
  const inComment = [], inCode = [];
  for (const f of files) {
    const s = textOf(neu, f), rg = commentRanges(f, s);
    let i = -1; while ((i = s.indexOf(p, i + 1)) >= 0) { const ln = s.slice(0, i).split('\n').length; (rg.some(([a, b]) => i >= a && i < b) ? inComment : inCode).push(`${f}:${ln}`); }
  }
  const attributed = git('grep', '-n', '-F', p, base, '--', 'src', 'app', 'test', 'scripts', 'src-tauri/src').split('\n').filter((l) => /the user|keeper|\bhis\b|\bhe\b|\bhim\b/i.test(l)).map((l) => l.slice(base.length + 1, base.length + 1 + 220));
  rows.push({ phrase: p, inCode: inCode.length, inComment, codeAt: inCode.slice(0, 3), attributedAtBase: attributed.slice(0, 3) });
}
const noCode = rows.filter((r) => r.inCode === 0 && r.inComment.length);
fs.writeFileSync(out, JSON.stringify({ phrases: rows.length, noCode: noCode.length, rows }, null, 1));
console.log(JSON.stringify({ phrases: rows.length, withCode: rows.filter((r) => r.inCode > 0).length, noCodeStillInComments: noCode.length }, null, 1));
for (const r of noCode) console.log(`\n### ${JSON.stringify(r.phrase)}\n  in comments: ${r.inComment.join(', ')}\n  at base: ${r.attributedAtBase.join('\n           ') || '(no attribution on the same line)'}`);
