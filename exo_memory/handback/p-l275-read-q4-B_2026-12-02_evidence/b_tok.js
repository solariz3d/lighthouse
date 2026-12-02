// b_tok.js (pane B, L275 Q4 read, C1): an independent check that a comments-only change changed no code, with a parser O did not write:
// node's own bundled acorn (8.16.0, reached with --expose-internals). For every changed .js/.cjs/.mjs file, base and new are each PARSED
// (module, then script) and compared twice: the token stream (type and raw text, comments dropped by acorn) and the syntax tree with every
// position field removed (so a newline that changes automatic semicolon insertion is caught, which a token stream alone would miss).
// .html: each <script> body the same way, and the markup outside scripts with <!-- --> removed and whitespace collapsed. .css: /* */ removed,
// whitespace collapsed. .rs: a separate rough strip (strings and chars kept, // and nested /* */ removed, whitespace collapsed), reported apart.
// Files are read from git objects, never a working tree:  node --expose-internals b_tok.js <repo> <base> <new> <out.json> [file ...]
'use strict';
const { execFileSync } = require('child_process'), fs = require('fs'), os = require('os');
try { os.setPriority(0, os.constants.priority.PRIORITY_BELOW_NORMAL); } catch (e) { /* */ }
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [repo, base, neu, out, ...only] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const show = (sha, f) => git('show', `${sha}:${f}`).replace(/\r\n/g, '\n');
const files = only.length ? only : git('diff', '--name-only', base, neu).split('\n').filter(Boolean);

function parse(src) {
  let last;
  for (const sourceType of ['module', 'script']) {
    const toks = [];
    try {
      const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType, allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true, allowImportExportEverywhere: true, onToken: toks });
      return { sourceType, toks: toks.map((t) => `${t.type.label}\u0001${src.slice(t.start, t.end)}`), tree: JSON.stringify(ast, (k, v) => (k === 'start' || k === 'end' || k === 'loc' || k === 'range' ? undefined : typeof v === 'bigint' ? `${v}n` : v)) };   // a BigInt literal's value as text (JSON has none)
    } catch (e) { last = e; }
  }
  return { error: String(last && last.message) };
}
function cmpJs(a, b) {
  const A = parse(a), B = parse(b);
  if (A.error || B.error) return { ok: false, why: `parse: base ${A.error || 'ok'} | new ${B.error || 'ok'}` };
  if (A.toks.length !== B.toks.length) return { ok: false, why: `token count ${A.toks.length} -> ${B.toks.length}` };
  for (let i = 0; i < A.toks.length; i++) if (A.toks[i] !== B.toks[i]) return { ok: false, why: `token ${i}: ${JSON.stringify(A.toks[i])} -> ${JSON.stringify(B.toks[i])}` };
  if (A.tree !== B.tree) return { ok: false, why: 'tokens equal but the syntax tree differs' };
  return { ok: true, tokens: A.toks.length, sourceType: A.sourceType };
}
const squash = (s) => s.replace(/\s+/g, ' ').trim();
function cmpHtml(a, b) {
  const scripts = (s) => [...s.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const outside = (s) => squash(s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '<script></script>').replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gi, (m, c) => `<style>${squash(c.replace(/\/\*[\s\S]*?\*\//g, ' '))}</style>`).replace(/<!--[\s\S]*?-->/g, ' '));
  const sa = scripts(a), sb = scripts(b);
  if (sa.length !== sb.length) return { ok: false, why: `script count ${sa.length} -> ${sb.length}` };
  for (let i = 0; i < sa.length; i++) { const r = cmpJs(sa[i], sb[i]); if (!r.ok) return { ok: false, why: `script ${i}: ${r.why}` }; }
  if (outside(a) !== outside(b)) return { ok: false, why: 'markup outside scripts differs' };
  return { ok: true, scripts: sa.length };
}
const cmpCss = (a, b) => (squash(a.replace(/\/\*[\s\S]*?\*\//g, ' ')) === squash(b.replace(/\/\*[\s\S]*?\*\//g, ' ')) ? { ok: true } : { ok: false, why: 'css differs' });
function rsStrip(s) {
  let o = '', i = 0;
  while (i < s.length) {
    const c = s[i], n = s[i + 1];
    if (c === '/' && n === '/') { while (i < s.length && s[i] !== '\n') i++; o += ' '; continue; }
    if (c === '/' && n === '*') { let d = 1; i += 2; while (i < s.length && d) { if (s[i] === '/' && s[i + 1] === '*') { d++; i += 2; } else if (s[i] === '*' && s[i + 1] === '/') { d--; i += 2; } else i++; } o += ' '; continue; }
    const raw = /^r(#*)"/.exec(s.slice(i, i + 10));
    if (raw && !/[A-Za-z0-9_]/.test(s[i - 1] || '')) { const end = '"' + raw[1]; const j = s.indexOf(end, i + raw[0].length); o += s.slice(i, j + end.length); i = j + end.length; continue; }
    if (c === '"') { let j = i + 1; while (j < s.length && s[j] !== '"') j += s[j] === '\\' ? 2 : 1; o += s.slice(i, j + 1); i = j + 1; continue; }
    if (c === "'" && /^'(\\.[^']*|[^'\\])'/.test(s.slice(i, i + 12))) { const m = /^'(\\.[^']*|[^'\\])'/.exec(s.slice(i, i + 12)); o += m[0]; i += m[0].length; continue; }
    o += c; i++;
  }
  return squash(o);
}
const rows = [];
for (const f of files) {
  let a, b;
  try { a = show(base, f); } catch (e) { rows.push({ f, ok: false, why: 'not at base' }); continue; }
  try { b = show(neu, f); } catch (e) { rows.push({ f, ok: false, why: 'not at new' }); continue; }
  const ext = f.split('.').pop();
  const r = /^(js|cjs|mjs)$/.test(ext) ? cmpJs(a, b) : ext === 'html' ? cmpHtml(a, b) : ext === 'css' ? cmpCss(a, b) : ext === 'rs' ? (rsStrip(a) === rsStrip(b) ? { ok: true, rough: true } : { ok: false, rough: true, why: 'rs differs' }) : { ok: false, why: `type ${ext} not checked` };
  rows.push({ f, ext, ...r });
}
const byExt = {}; for (const r of rows) { const k = r.ext || '?'; byExt[k] = byExt[k] || { n: 0, ok: 0 }; byExt[k].n++; if (r.ok) byExt[k].ok++; }
const sum = { method: `node ${process.version} bundled acorn ${acorn.version}: parse + token stream + position-free syntax tree`, base, new: neu, files: rows.length, ok: rows.filter((r) => r.ok).length, byExt, failed: rows.filter((r) => !r.ok) };
fs.writeFileSync(out, JSON.stringify({ ...sum, rows }, null, 1)); console.log(JSON.stringify(sum, null, 1));
