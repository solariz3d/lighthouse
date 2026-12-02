// o_anchors2.js (pane O, L275 B4; scratch): EVERY mutation harness's anchors, read from the mutant definitions themselves, not
// from a regex over the text (o_anchors.js's regex lost its place at a template literal holding ${}, and so never saw B4).
// Parser: node's bundled acorn (run with --expose-internals). Shapes read:
//   edits: [[file, from, to], ...]      and      { file, from, to }   (file may be a const of the harness, or omitted: then the
//   harness's single file const is used and the row says so).
// A value is static when it is a string literal, a template with no ${}, a const holding one, or a '+' of those; anything
// else is DYNAMIC and listed, not guessed. Each static anchor is counted in its target file at every <rev> given; a harness
// applies a mutant only when its anchor occurs EXACTLY once.
//   usage: node --expose-internals o_anchors2.js <repo> <rev-to-check> [<rev-to-compare> ...]
'use strict';
const { execFileSync } = require('child_process'), path = require('path');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const [repo, rev, ...cmp] = process.argv.slice(2);
const git = (...a) => execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });
const show = (r, f) => { try { return git('show', `${r}:${f}`); } catch (e) { return null; } };
const harnesses = git('ls-tree', '-r', '--name-only', rev, '--', 'test', 'app/test').split('\n').filter((f) => /mutation\.test\.js$/.test(f));
const parse = (src) => { for (const sourceType of ['module', 'script']) { try { return acorn.parse(src, { ecmaVersion: 'latest', sourceType, allowHashBang: true, allowReturnOutsideFunction: true, allowAwaitOutsideFunction: true }); } catch (e) { /* next */ } } return null; };
function walk(n, fn) { if (!n || typeof n.type !== 'string') return; fn(n); for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach((x) => walk(x, fn)); else if (v && typeof v.type === 'string') walk(v, fn); } }
const files = new Map(); const fileList = (r) => { if (!files.has(r)) files.set(r, new Set(git('ls-tree', '-r', '--name-only', r).split('\n'))); return files.get(r); };
function resolve(h, name) {
  const all = fileList(rev), hd = path.posix.dirname(h);
  for (const c of [name, 'src/' + name, 'app/' + name, path.posix.normalize('src/' + name), path.posix.normalize(hd + '/' + name), path.posix.normalize('app/test/' + name)]) if (all.has(c)) return c;
  return null;
}
const rows = [], dynamic = [], unparsed = [], noShape = [];
for (const h of harnesses) {
  const src = show(rev, h), ast = parse(src);
  if (!ast) { unparsed.push(h); continue; }
  const consts = new Map();
  walk(ast, (n) => { if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.init) consts.set(n.id.name, n.init); });
  const val = (n, depth = 0) => {
    if (!n || depth > 8) return undefined;
    if (n.type === 'Literal' && typeof n.value === 'string') return n.value;
    if (n.type === 'TemplateLiteral' && n.expressions.length === 0) return n.quasis.map((q) => q.value.cooked).join('');
    if (n.type === 'TemplateLiteral') { let s = ''; for (let i = 0; i < n.quasis.length; i++) { s += n.quasis[i].value.cooked; if (i < n.expressions.length) { const v = val(n.expressions[i], depth + 1); if (v === undefined) return undefined; s += v; } } return s; }
    if (n.type === 'Identifier' && consts.has(n.name)) return val(consts.get(n.name), depth + 1);
    if (n.type === 'BinaryExpression' && n.operator === '+') { const a = val(n.left, depth + 1), b = val(n.right, depth + 1); return a === undefined || b === undefined ? undefined : a + b; }
    return undefined;
  };
  const fileConsts = [...consts].map(([k, v]) => [k, val(v)]).filter(([, v]) => typeof v === 'string' && /\.(js|cjs|rs|css|html)$/.test(v) && resolve(h, v));
  const found = [];
  walk(ast, (n) => {
    if (n.type === 'Property' && n.key && (n.key.name === 'edits' || n.key.value === 'edits') && n.value.type === 'ArrayExpression') {
      for (const e of n.value.elements) if (e && e.type === 'ArrayExpression' && e.elements.length >= 3) found.push({ fileNode: e.elements[0], fromNode: e.elements[1], line: e.loc ? e.loc.start.line : null, at: e.start });
    }
    if (n.type === 'ObjectExpression') {
      const p = (k) => n.properties.find((q) => q.type === 'Property' && q.key && (q.key.name === k || q.key.value === k));
      const fr = p('from'); if (fr) found.push({ fileNode: p('file') ? p('file').value : null, fromNode: fr.value, at: n.start });
    }
  });
  if (!found.length) noShape.push(h);
  for (const x of found) {
    const lineNo = src.slice(0, x.at).split('\n').length, idNode = null;
    const from = val(x.fromNode);
    let fileName = x.fileNode ? val(x.fileNode) : (fileConsts.length === 1 ? fileConsts[0][1] : undefined);
    const target = typeof fileName === 'string' ? resolve(h, fileName) : null;
    if (from === undefined || !target) { dynamic.push({ h, line: lineNo, from: from === undefined ? 'DYNAMIC: ' + src.slice(x.fromNode.start, x.fromNode.end).slice(0, 90) : from.slice(0, 60), full: from, file: fileName === undefined ? 'UNRESOLVED' : fileName }); continue; }
    const count = (r) => { const t = show(r, target); return t === null ? null : t.split(from).length - 1; };
    const c = { [rev]: count(rev) }; for (const r of cmp) c[r] = count(r);
    rows.push({ h, line: lineNo, target, from: from.slice(0, 100), counts: c });
  }
}
const off = rows.filter((r) => r.counts[rev] !== 1);
console.log(JSON.stringify({ rev, compare: cmp, harnesses: harnesses.length, unparsed, harnessesWithNoMutantShape: noShape, staticAnchors: rows.length, dynamicOrUnresolved: dynamic.length, notExactlyOnceAt: { [rev]: off.length } }, null, 1));
console.log('\n## static anchors NOT exactly once at ' + rev); for (const r of off) console.log(JSON.stringify(r));
console.log('\n## dynamic or unresolved (not counted)'); for (const d of dynamic) console.log(JSON.stringify(d));
const moved = rows.filter((r) => cmp.some((x) => (r.counts[x] === 1) !== (r.counts[rev] === 1)));
console.log('\n## exactly-once status differs from a compare rev'); for (const r of moved) console.log(JSON.stringify(r));
